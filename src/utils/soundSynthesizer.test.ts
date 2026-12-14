import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function freshAudio() {
  const { sportsAudio } = await import('./soundSynthesizer');
  return sportsAudio;
}

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

afterEach(() => vi.unstubAllGlobals());

describe('saved audio preference', () => {
  it('starts muted when no preference has been saved', async () => {
    expect((await freshAudio()).isMuted).toBe(true);
    expect(localStorage.getItem('ignite_audio_muted')).toBeNull();
  });

  it.each([['true', true], ['false', false]] as const)(
    'restores the saved %s preference on a fresh import',
    async (saved, muted) => {
      localStorage.setItem('ignite_audio_muted', saved);
      expect((await freshAudio()).isMuted).toBe(muted);
    },
  );

  it('persists both toggle directions and restores the last choice', async () => {
    const audio = await freshAudio();
    expect(audio.toggleMute()).toBe(false);
    expect(audio.isMuted).toBe(false);
    expect(localStorage.getItem('ignite_audio_muted')).toBe('false');
    expect(audio.toggleMute()).toBe(true);
    expect(audio.isMuted).toBe(true);
    expect(localStorage.getItem('ignite_audio_muted')).toBe('true');
    vi.resetModules();
    expect((await freshAudio()).isMuted).toBe(true);
  });

  it('applies the requested state rather than toggling it in setMuted', async () => {
    const audio = await freshAudio();
    audio.setMuted(false);
    audio.setMuted(false);
    expect(audio.isMuted).toBe(false);
    expect(localStorage.getItem('ignite_audio_muted')).toBe('false');
    vi.resetModules();
    expect((await freshAudio()).isMuted).toBe(false);
  });

  it('silences and restores the master gain while reusing its audio context', async () => {
    const gain = { setValueAtTime: vi.fn(), cancelScheduledValues: vi.fn(), setTargetAtTime: vi.fn() };
    const context = { currentTime: 42, state: 'suspended', destination: {}, createGain: vi.fn(() => ({ gain, connect: vi.fn() })), resume: vi.fn(() => Promise.resolve()) };
    const AudioContext = vi.fn(function () { return context; });
    vi.stubGlobal('AudioContext', AudioContext);
    const audio = await freshAudio();
    audio.setMuted(false);
    expect(context.resume).toHaveBeenCalled();
    expect(gain.setTargetAtTime).toHaveBeenLastCalledWith(0.75, 42, 0.05);
    audio.setMuted(true);
    expect(gain.setTargetAtTime).toHaveBeenLastCalledWith(0, 42, 0.05);
    audio.setMuted(false);
    expect(gain.setTargetAtTime).toHaveBeenLastCalledWith(0.75, 42, 0.05);
    expect(AudioContext).toHaveBeenCalledOnce();
  });
});
