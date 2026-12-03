import { describe, expect, it, vi } from 'vitest';
import { AudioManager } from '../src/audio';

interface FakeAudioContextHandle {
  ctx: AudioContext;
  setState: (next: AudioContextState) => void;
  allowResume: () => void;
  oscillatorsStarted: () => number;
}

function createFakeAudioContext(initialState: AudioContextState): FakeAudioContextHandle {
  let state: AudioContextState = initialState;
  let resumeAllowed = initialState === 'running';
  let startedOscillators = 0;
  const listeners = new Set<() => void>();

  const makeParam = (initialValue = 0) => ({
    value: initialValue,
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
  });

  const makeNode = () => ({
    connect: vi.fn(),
    gain: makeParam(1),
    frequency: makeParam(440),
    Q: makeParam(1),
    type: 'lowpass',
  });

  const ctx = {
    get state(): AudioContextState {
      return state;
    },
    currentTime: 0,
    destination: {},
    createGain: vi.fn(() => makeNode()),
    createBiquadFilter: vi.fn(() => makeNode()),
    createOscillator: vi.fn(() => ({
      type: 'sine',
      frequency: makeParam(440),
      connect: vi.fn(),
      start: vi.fn(() => {
        startedOscillators += 1;
      }),
      stop: vi.fn(),
    })),
    resume: vi.fn(async () => {
      if (resumeAllowed) {
        state = 'running';
        listeners.forEach((cb) => cb());
      }
    }),
    close: vi.fn(async () => {
      state = 'closed';
    }),
    addEventListener: vi.fn((event: string, cb: () => void) => {
      if (event === 'statechange') listeners.add(cb);
    }),
    removeEventListener: vi.fn((event: string, cb: () => void) => {
      if (event === 'statechange') listeners.delete(cb);
    }),
  } as unknown as AudioContext;

  return {
    ctx,
    setState(next: AudioContextState) {
      state = next;
      listeners.forEach((cb) => cb());
    },
    allowResume() {
      resumeAllowed = true;
    },
    oscillatorsStarted: () => startedOscillators,
  };
}

describe('AudioManager', () => {
  it('inicia la música inmediatamente al llamar unlock() si el navegador permite autoplay', () => {
    const fake = createFakeAudioContext('running');
    const manager = new AudioManager(
      { sfxVolume: 0.7, musicVolume: 0.4 },
      { createAudioContext: () => fake.ctx }
    );

    manager.unlock();

    expect(manager.isAutoplayBlocked()).toBe(false);
    expect(manager.isMusicLoopActive()).toBe(true);
    expect(fake.oscillatorsStarted()).toBeGreaterThan(0);

    manager.destroy();
  });

  it('notifica bloqueo cuando AudioContext inicia suspendido y arranca la música apenas se reanuda', async () => {
    const fake = createFakeAudioContext('suspended');
    const stateChanges: boolean[] = [];

    const manager = new AudioManager(
      { sfxVolume: 0.7, musicVolume: 0.4 },
      {
        createAudioContext: () => fake.ctx,
        onAutoplayStateChange: (blocked) => stateChanges.push(blocked),
      }
    );

    // Intento al cargar la página mientras el navegador aún bloquea autoplay
    manager.unlock();
    await Promise.resolve();

    expect(manager.isAutoplayBlocked()).toBe(true);
    expect(manager.isMusicLoopActive()).toBe(false);
    expect(stateChanges).toEqual([true]);

    // Primera interacción del usuario: el navegador permite resume()
    fake.allowResume();
    manager.unlock();
    await Promise.resolve();

    expect(manager.isAutoplayBlocked()).toBe(false);
    expect(manager.isMusicLoopActive()).toBe(true);
    expect(fake.oscillatorsStarted()).toBeGreaterThan(0);
    expect(stateChanges).toEqual([true, false]);

    manager.destroy();
  });

  it('detiene el bucle musical al bajar el volumen de música a 0', () => {
    const fake = createFakeAudioContext('running');
    const manager = new AudioManager(
      { sfxVolume: 0.7, musicVolume: 0.35 },
      { createAudioContext: () => fake.ctx }
    );

    manager.unlock();
    expect(manager.isMusicLoopActive()).toBe(true);

    manager.applySettings({ sfxVolume: 0.7, musicVolume: 0 });
    expect(manager.isMusicLoopActive()).toBe(false);
    expect(manager.isAutoplayBlocked()).toBe(false);

    manager.destroy();
  });
});
