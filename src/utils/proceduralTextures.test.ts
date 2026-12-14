import * as THREE from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBasketballTexture, createCricketSeamTexture, createFootballTexture } from './proceduralTextures';

function canvasContext() {
  return {
    createImageData: vi.fn((width: number, height: number) => ({ width, height, data: new Uint8ClampedArray(width * height * 4) })),
    putImageData: vi.fn<(image: ImageData, x: number, y: number) => void>(),
    save: vi.fn(), restore: vi.fn(), fillText: vi.fn(), fillRect: vi.fn(),
    beginPath: vi.fn(), moveTo: vi.fn<(x: number, y: number) => void>(), lineTo: vi.fn<(x: number, y: number) => void>(), stroke: vi.fn(),
  };
}

let context: ReturnType<typeof canvasContext>;
beforeEach(() => {
  context = canvasContext();
  // Test the real pixel generator and Three texture without a GPU or native
  // canvas dependency. Text painting and seam draw calls are recorded only.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
});

describe('procedural sports textures', () => {
  it.each([
    ['football', createFootballTexture],
    ['basketball', createBasketballTexture],
  ] as const)('makes a nonblank, opaque %s texture with the expected wrapping', (_name, create) => {
    const texture = create();
    expect(texture).toBeInstanceOf(THREE.CanvasTexture);
    expect(texture.image.width).toBe(1024);
    expect(texture.image.height).toBe(512);
    expect(texture.wrapS).toBe(THREE.RepeatWrapping);
    expect(texture.wrapT).toBe(THREE.ClampToEdgeWrapping);
    expect(context.putImageData).toHaveBeenCalledOnce();
    const pixels = context.putImageData.mock.calls[0][0].data as Uint8ClampedArray;
    const colors = new Set<number>();
    let opaque = true;
    for (let i = 0; i < pixels.length; i += 4) {
      colors.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2]);
      if (pixels[i + 3] !== 255) opaque = false;
    }
    expect(opaque).toBe(true);
    expect(colors.size).toBeGreaterThan(1);
    texture.dispose();
  });

  it('draws a cricket seam strip that repeats in both directions', () => {
    const texture = createCricketSeamTexture();
    expect(texture).toBeInstanceOf(THREE.CanvasTexture);
    expect(texture.image.width).toBe(512);
    expect(texture.image.height).toBe(64);
    expect(texture.wrapS).toBe(THREE.RepeatWrapping);
    expect(texture.wrapT).toBe(THREE.RepeatWrapping);
    expect(context.fillRect).toHaveBeenCalledWith(0, 0, 512, 64);
    expect(context.stroke).toHaveBeenCalled();
    for (const [x, y] of [...context.moveTo.mock.calls, ...context.lineTo.mock.calls]) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(512);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(64);
    }
    texture.dispose();
  });
});
