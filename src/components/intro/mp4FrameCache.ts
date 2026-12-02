export interface CachedFrame {
  ts: number;
  blob: Blob;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Cleans the green-screen edge halo from the mounds PNG and returns a blob URL.
 */
export async function cleanMoundsImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 1344;
        const h = img.naturalHeight || 752;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a === 0) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const m = r > b ? r : b;
          const d = (g - m) / 255;
          if (d > 0) {
            const factor = 1 - smoothstep(0.10, 0.38, d);
            data[i + 3] = Math.round(a * factor);
            data[i + 1] = Math.min(g, Math.round(m * 0.96));
          }
        }

        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(URL.createObjectURL(blob));
            } else {
              resolve(src);
            }
          },
          'image/png'
        );
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

interface Mp4Box {
  type: string;
  start: number;
  dataStart: number;
  end: number;
}

function readFourCC(view: DataView, offset: number): string {
  return String.fromCharCode(
    view.getUint8(offset),
    view.getUint8(offset + 1),
    view.getUint8(offset + 2),
    view.getUint8(offset + 3)
  );
}

function iterBoxes(view: DataView, start: number, end: number): Mp4Box[] {
  const boxes: Mp4Box[] = [];
  let pos = start;
  while (pos + 8 <= end) {
    let size = view.getUint32(pos, false);
    const type = readFourCC(view, pos + 4);
    let headerSize = 8;
    if (size === 1) {
      if (pos + 16 > end) break;
      const hi = view.getUint32(pos + 8, false);
      const lo = view.getUint32(pos + 12, false);
      size = hi * 4294967296 + lo;
      headerSize = 16;
    } else if (size === 0) {
      size = end - pos;
    }
    if (size < headerSize) break;
    const boxEnd = Math.min(end, pos + size);
    boxes.push({ type, start: pos, dataStart: pos + headerSize, end: boxEnd });
    pos = boxEnd;
  }
  return boxes;
}

function findBox(view: DataView, start: number, end: number, target: string): Mp4Box | null {
  for (const b of iterBoxes(view, start, end)) {
    if (b.type === target) return b;
  }
  return null;
}

interface ParsedVideoTrack {
  codec: string;
  description: Uint8Array;
  samples: Array<{ offset: number; size: number; tsUs: number; isKey: boolean }>;
}

function parseMp4VideoTrack(buffer: ArrayBuffer): ParsedVideoTrack | null {
  const view = new DataView(buffer);
  const moov = findBox(view, 0, buffer.byteLength, 'moov');
  if (!moov) return null;

  const traks = iterBoxes(view, moov.dataStart, moov.end).filter((b) => b.type === 'trak');
  for (const trak of traks) {
    const mdia = findBox(view, trak.dataStart, trak.end, 'mdia');
    if (!mdia) continue;
    const hdlr = findBox(view, mdia.dataStart, mdia.end, 'hdlr');
    if (!hdlr || hdlr.dataStart + 12 > hdlr.end) continue;
    const handlerType = readFourCC(view, hdlr.dataStart + 8);
    if (handlerType !== 'vide') continue;

    const mdhd = findBox(view, mdia.dataStart, mdia.end, 'mdhd');
    let timescale = 24000;
    if (mdhd) {
      const ver = view.getUint8(mdhd.dataStart);
      timescale =
        ver === 1
          ? view.getUint32(mdhd.dataStart + 20, false)
          : view.getUint32(mdhd.dataStart + 12, false);
      if (!timescale) timescale = 24000;
    }

    const minf = findBox(view, mdia.dataStart, mdia.end, 'minf');
    if (!minf) continue;
    const stbl = findBox(view, minf.dataStart, minf.end, 'stbl');
    if (!stbl) continue;

    const stsd = findBox(view, stbl.dataStart, stbl.end, 'stsd');
    const stsz = findBox(view, stbl.dataStart, stbl.end, 'stsz');
    const stsc = findBox(view, stbl.dataStart, stbl.end, 'stsc');
    const stco = findBox(view, stbl.dataStart, stbl.end, 'stco');
    const co64 = findBox(view, stbl.dataStart, stbl.end, 'co64');
    const stss = findBox(view, stbl.dataStart, stbl.end, 'stss');
    const stts = findBox(view, stbl.dataStart, stbl.end, 'stts');

    if (!stsd || !stsz || !stsc || (!stco && !co64)) continue;

    // Parse avcC inside stsd -> avc1/avc3
    const entryStart = stsd.dataStart + 8;
    const sampleEntries = iterBoxes(view, entryStart, stsd.end);
    const avcEntry = sampleEntries.find((b) => b.type === 'avc1' || b.type === 'avc3');
    if (!avcEntry) continue;

    const avcC = findBox(view, avcEntry.dataStart + 78, avcEntry.end, 'avcC');
    if (!avcC || avcC.dataStart + 4 > avcC.end) continue;

    const description = new Uint8Array(buffer, avcC.dataStart, avcC.end - avcC.dataStart);
    const profile = description[1].toString(16).padStart(2, '0');
    const compat = description[2].toString(16).padStart(2, '0');
    const level = description[3].toString(16).padStart(2, '0');
    const codec = `avc1.${profile}${compat}${level}`;

    // Parse stsz
    const constantSize = view.getUint32(stsz.dataStart + 4, false);
    const sampleCount = view.getUint32(stsz.dataStart + 8, false);
    const sizes = new Uint32Array(sampleCount);
    if (constantSize > 0) {
      sizes.fill(constantSize);
    } else {
      for (let i = 0; i < sampleCount; i++) {
        sizes[i] = view.getUint32(stsz.dataStart + 12 + i * 4, false);
      }
    }

    // Parse stco / co64
    const chunkOffsets: number[] = [];
    if (stco) {
      const count = view.getUint32(stco.dataStart + 4, false);
      for (let i = 0; i < count; i++) {
        chunkOffsets.push(view.getUint32(stco.dataStart + 8 + i * 4, false));
      }
    } else if (co64) {
      const count = view.getUint32(co64.dataStart + 4, false);
      for (let i = 0; i < count; i++) {
        const hi = view.getUint32(co64.dataStart + 8 + i * 8, false);
        const lo = view.getUint32(co64.dataStart + 12 + i * 8, false);
        chunkOffsets.push(hi * 4294967296 + lo);
      }
    }

    // Parse stsc
    const stscCount = view.getUint32(stsc.dataStart + 4, false);
    const stscEntries: Array<{ firstChunk: number; samplesPerChunk: number }> = [];
    for (let i = 0; i < stscCount; i++) {
      const base = stsc.dataStart + 8 + i * 12;
      stscEntries.push({
        firstChunk: view.getUint32(base, false),
        samplesPerChunk: view.getUint32(base + 4, false),
      });
    }

    // Parse stss (1-based)
    const keySet = new Set<number>();
    if (stss) {
      const count = view.getUint32(stss.dataStart + 4, false);
      for (let i = 0; i < count; i++) {
        keySet.add(view.getUint32(stss.dataStart + 8 + i * 4, false) - 1);
      }
    }

    // Parse stts
    const sampleDurations = new Uint32Array(sampleCount);
    if (stts) {
      const count = view.getUint32(stts.dataStart + 4, false);
      let idx = 0;
      for (let i = 0; i < count && idx < sampleCount; i++) {
        const sc = view.getUint32(stts.dataStart + 8 + i * 8, false);
        const sd = view.getUint32(stts.dataStart + 12 + i * 8, false);
        for (let k = 0; k < sc && idx < sampleCount; k++) {
          sampleDurations[idx++] = sd;
        }
      }
    } else {
      sampleDurations.fill(Math.round(timescale / 24));
    }

    // Build samples
    const samples: ParsedVideoTrack['samples'] = [];
    let sampleIdx = 0;
    let dts = 0;
    for (let c = 0; c < chunkOffsets.length && sampleIdx < sampleCount; c++) {
      const chunkNumber = c + 1;
      let spc = 1;
      for (let e = stscEntries.length - 1; e >= 0; e--) {
        if (chunkNumber >= stscEntries[e].firstChunk) {
          spc = stscEntries[e].samplesPerChunk;
          break;
        }
      }
      let offset = chunkOffsets[c];
      for (let s = 0; s < spc && sampleIdx < sampleCount; s++) {
        const size = sizes[sampleIdx];
        const tsUs = Math.round((dts / timescale) * 1_000_000);
        const isKey = stss ? keySet.has(sampleIdx) : true;
        samples.push({ offset, size, tsUs, isKey });
        offset += size;
        dts += sampleDurations[sampleIdx];
        sampleIdx++;
      }
    }

    return { codec, description, samples };
  }

  return null;
}

export class CameraFrameCache {
  public frames: CachedFrame[] = [];
  private bitmaps = new Map<number, ImageBitmap>();
  private inFlight = new Set<number>();
  private destroyed = false;

  public get ready(): boolean {
    return this.frames.length > 20;
  }

  public async load(videoUrl: string): Promise<void> {
    if (typeof VideoDecoder !== 'undefined' && typeof EncodedVideoChunk !== 'undefined') {
      try {
        const ok = await this.loadWithWebCodecs(videoUrl);
        if (ok && this.frames.length > 20) return;
      } catch {
        // fall through to RVFC fallback
      }
    }

    if (!this.destroyed) {
      await this.loadWithVideoFallback(videoUrl).catch(() => {});
    }
  }

  private async loadWithWebCodecs(videoUrl: string): Promise<boolean> {
    const res = await fetch(videoUrl, { mode: 'cors' });
    if (!res.ok) return false;
    const buffer = await res.arrayBuffer();
    if (this.destroyed) return false;

    const track = parseMp4VideoTrack(buffer);
    if (!track || track.samples.length === 0) return false;

    const support = await VideoDecoder.isConfigSupported({
      codec: track.codec,
      description: track.description,
    });
    if (!support.supported) return false;

    const offscreen = document.createElement('canvas');
    offscreen.width = 1280;
    offscreen.height = 720;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return false;

    const collected: CachedFrame[] = [];
    const blobPromises: Promise<void>[] = [];

    const decoder = new VideoDecoder({
      output: (frame) => {
        if (this.destroyed) {
          frame.close();
          return;
        }
        const ts = frame.timestamp ?? 0;
        ctx.drawImage(frame, 0, 0, 1280, 720);
        frame.close();
        const p = new Promise<void>((resolve) => {
          offscreen.toBlob(
            (blob) => {
              if (blob && !this.destroyed) {
                collected.push({ ts, blob });
              }
              resolve();
            },
            'image/jpeg',
            0.86
          );
        });
        blobPromises.push(p);
      },
      error: () => {
        // handled by flush catch
      },
    });

    decoder.configure({
      codec: track.codec,
      description: track.description,
      hardwareAcceleration: 'prefer-hardware',
    });

    for (const s of track.samples) {
      if (this.destroyed) break;
      const chunk = new EncodedVideoChunk({
        type: s.isKey ? 'key' : 'delta',
        timestamp: s.tsUs,
        data: new Uint8Array(buffer, s.offset, s.size),
      });
      decoder.decode(chunk);
    }

    await decoder.flush();
    decoder.close();
    await Promise.all(blobPromises);

    if (this.destroyed) return false;
    collected.sort((a, b) => a.ts - b.ts);
    this.frames = collected;
    return collected.length > 20;
  }

  private async loadWithVideoFallback(videoUrl: string): Promise<void> {
    return new Promise((resolve) => {
      const video = document.createElement('video');
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.src = videoUrl;

      const rvfc = (video as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: (now: number, meta: { mediaTime: number }) => void) => number;
      }).requestVideoFrameCallback;

      if (!rvfc) {
        resolve();
        return;
      }

      const offscreen = document.createElement('canvas');
      offscreen.width = 1280;
      offscreen.height = 720;
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        resolve();
        return;
      }

      const collected: CachedFrame[] = [];
      const blobPromises: Promise<void>[] = [];
      let done = false;

      const finish = async () => {
        if (done) return;
        done = true;
        await Promise.all(blobPromises);
        if (!this.destroyed) {
          collected.sort((a, b) => a.ts - b.ts);
          this.frames = collected;
        }
        video.pause();
        video.removeAttribute('src');
        video.load();
        resolve();
      };

      const onFrame = (_now: number, meta: { mediaTime: number }) => {
        if (this.destroyed || done) return;
        ctx.drawImage(video, 0, 0, 1280, 720);
        const ts = Math.round(meta.mediaTime * 1_000_000);
        const p = new Promise<void>((res) => {
          offscreen.toBlob(
            (blob) => {
              if (blob && !this.destroyed) {
                collected.push({ ts, blob });
              }
              res();
            },
            'image/jpeg',
            0.86
          );
        });
        blobPromises.push(p);

        if (!video.ended) {
          rvfc.call(video, onFrame);
        }
      };

      video.addEventListener('ended', () => void finish(), { once: true });
      video.addEventListener('error', () => void finish(), { once: true });

      rvfc.call(video, onFrame);
      video.play().catch(() => void finish());
    });
  }

  public drawAtProgress(canvas: HTMLCanvasElement, p: number, dir: 1 | -1): void {
    if (!this.ready || this.destroyed) return;
    const total = this.frames.length;
    const target = Math.max(0, Math.min(total - 1, Math.round(p * (total - 1))));

    // Pre-decode up to 6 frames ahead in direction of travel, max 4 in flight
    for (let step = 0; step <= 6; step++) {
      if (this.inFlight.size >= 4) break;
      const idx = target + step * dir;
      if (idx < 0 || idx >= total) continue;
      if (this.bitmaps.has(idx) || this.inFlight.has(idx)) continue;
      this.inFlight.add(idx);
      createImageBitmap(this.frames[idx].blob)
        .then((bmp) => {
          this.inFlight.delete(idx);
          if (this.destroyed) {
            bmp.close();
            return;
          }
          this.bitmaps.set(idx, bmp);
        })
        .catch(() => {
          this.inFlight.delete(idx);
        });
    }

    // Find nearest already-decoded frame at or behind target
    let drawIdx: number | null = null;
    for (let offset = 0; offset < total; offset++) {
      const candidate = target - offset * dir;
      if (candidate >= 0 && candidate < total && this.bitmaps.has(candidate)) {
        drawIdx = candidate;
        break;
      }
      const alt = target + offset * dir;
      if (alt >= 0 && alt < total && this.bitmaps.has(alt)) {
        drawIdx = alt;
        break;
      }
    }

    if (drawIdx !== null) {
      const bmp = this.bitmaps.get(drawIdx);
      const ctx = canvas.getContext('2d');
      if (bmp && ctx) {
        ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      }
    }

    // Prune bitmaps more than 10 frames away once > 24 cached
    if (this.bitmaps.size > 24) {
      for (const [idx, bmp] of this.bitmaps.entries()) {
        if (Math.abs(idx - target) > 10) {
          bmp.close();
          this.bitmaps.delete(idx);
        }
      }
    }
  }

  public destroy(): void {
    this.destroyed = true;
    for (const bmp of this.bitmaps.values()) {
      bmp.close();
    }
    this.bitmaps.clear();
    this.inFlight.clear();
    this.frames = [];
  }
}
