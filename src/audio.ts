import { clampVolume } from './audio-settings';
import type { AudioSettings } from './types';

interface AmbientStep {
  melodyHz: number;
  bassHz?: number;
}

export interface AudioManagerOptions {
  onAutoplayStateChange?: (blocked: boolean) => void;
  createAudioContext?: () => AudioContext | null;
}

// Progresión ambiental suave: Cmaj7 -> Am7 -> Fmaj7 -> G6
const AMBIENT_LOOP: readonly AmbientStep[] = [
  { bassHz: 130.81, melodyHz: 329.63 }, // C3 + E4
  { melodyHz: 392.0 },                  // G4
  { melodyHz: 493.88 },                 // B4
  { melodyHz: 392.0 },                  // G4

  { bassHz: 110.0, melodyHz: 261.63 },  // A2 + C4
  { melodyHz: 329.63 },                 // E4
  { melodyHz: 392.0 },                  // G4
  { melodyHz: 329.63 },                 // E4

  { bassHz: 87.31, melodyHz: 220.0 },   // F2 + A3
  { melodyHz: 261.63 },                 // C4
  { melodyHz: 329.63 },                 // E4
  { melodyHz: 261.63 },                 // C4

  { bassHz: 98.0, melodyHz: 246.94 },   // G2 + B3
  { melodyHz: 293.66 },                 // D4
  { melodyHz: 329.63 },                 // E4
  { melodyHz: 293.66 },                 // D4
];

const STEP_DURATION_SECONDS = 0.48;
const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'click'] as const;

/**
 * Motor de audio procedural basado en Web Audio API nativa (cero archivos externos).
 * Intenta iniciar la música al cargar la página y gestiona de forma automática el
 * desbloqueo cuando el navegador restringe el autoplay hasta la primera interacción.
 */
export class AudioManager {
  private readonly onAutoplayStateChange?: (blocked: boolean) => void;
  private readonly createAudioContext: () => AudioContext | null;

  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;

  private sfxVolume: number;
  private musicVolume: number;
  private ducked = false;
  private musicTimerId: ReturnType<typeof setInterval> | null = null;
  private stepIndex = 0;
  private unlockListenersAttached = false;
  private lastReportedBlocked = false;

  constructor(initialSettings: Readonly<AudioSettings>, options: AudioManagerOptions = {}) {
    this.sfxVolume = clampVolume(initialSettings.sfxVolume);
    this.musicVolume = clampVolume(initialSettings.musicVolume);
    this.onAutoplayStateChange = options.onAutoplayStateChange;
    this.createAudioContext = options.createAudioContext ?? createBrowserAudioContext;

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
    }
  }

  /**
   * Intenta crear y reanudar el AudioContext de inmediato.
   * Si el navegador permite autoplay, la música arranca al instante; si lo mantiene
   * suspendido, registra listeners persistentes hasta lograr desbloquearlo.
   */
  public unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'running') {
      this.detachUnlockListeners();
      this.syncMusicPlayback();
      this.notifyAutoplayState();
      return;
    }

    this.attachUnlockListeners();
    this.notifyAutoplayState();

    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running') {
            this.detachUnlockListeners();
          }
          this.syncMusicPlayback();
          this.notifyAutoplayState();
        })
        .catch(() => {
          this.notifyAutoplayState();
        });
    }
  }

  public isAutoplayBlocked(): boolean {
    return this.musicVolume > 0 && this.ctx !== null && this.ctx.state !== 'running';
  }

  public isMusicLoopActive(): boolean {
    return this.musicTimerId !== null;
  }

  public applySettings(settings: Readonly<AudioSettings>): void {
    this.sfxVolume = clampVolume(settings.sfxVolume);
    this.musicVolume = clampVolume(settings.musicVolume);
    this.updateGains();
    this.syncMusicPlayback();
    this.notifyAutoplayState();
  }

  public setMusicDucked(ducked: boolean): void {
    if (this.ducked === ducked) return;
    this.ducked = ducked;
    this.updateGains();
  }

  public playUiClick(): void {
    this.playTone({
      startFreq: 520,
      endFreq: 660,
      duration: 0.055,
      type: 'sine',
      gain: 0.14,
    });
  }

  public playCollectNormal(): void {
    this.playTone({
      startFreq: 587.33,
      duration: 0.085,
      type: 'triangle',
      gain: 0.22,
    });
    this.playTone({
      startFreq: 880,
      duration: 0.13,
      delay: 0.055,
      type: 'sine',
      gain: 0.2,
    });
  }

  public playCollectBonus(): void {
    const notes = [659.25, 880, 1318.51];
    notes.forEach((freq, idx) => {
      this.playTone({
        startFreq: freq,
        duration: 0.14,
        delay: idx * 0.055,
        type: 'triangle',
        gain: 0.22,
      });
    });
  }

  public playStartGame(): void {
    const notes = [392, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      this.playTone({
        startFreq: freq,
        duration: 0.16,
        delay: idx * 0.06,
        type: 'triangle',
        gain: 0.2,
      });
    });
  }

  public playPause(paused: boolean): void {
    this.playTone({
      startFreq: paused ? 440 : 330,
      endFreq: paused ? 330 : 440,
      duration: 0.11,
      type: 'sine',
      gain: 0.18,
    });
  }

  public playVictory(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      this.playTone({
        startFreq: freq,
        duration: idx === fanfare.length - 1 ? 0.42 : 0.16,
        delay: idx * 0.095,
        type: 'triangle',
        gain: 0.24,
      });
    });

    // Acorde cálido de cierre
    this.playTone({
      startFreq: 523.25,
      duration: 0.5,
      delay: 0.285,
      type: 'sine',
      gain: 0.14,
    });
  }

  public playSfxPreview(): void {
    this.playCollectNormal();
  }

  public playPowerUp(): void {
    const notes = [523.25, 659.25, 987.77];
    notes.forEach((freq, idx) => {
      this.playTone({
        startFreq: freq,
        duration: 0.15,
        delay: idx * 0.05,
        type: 'sine',
        gain: 0.22,
      });
    });
  }

  public playShieldBreak(): void {
    this.playTone({
      startFreq: 760,
      endFreq: 420,
      duration: 0.12,
      type: 'triangle',
      gain: 0.22,
    });
    this.playTone({
      startFreq: 520,
      endFreq: 680,
      duration: 0.1,
      delay: 0.07,
      type: 'sine',
      gain: 0.16,
    });
  }

  public playDamage(): void {
    this.playTone({
      startFreq: 210,
      endFreq: 85,
      duration: 0.18,
      type: 'sawtooth',
      gain: 0.2,
    });
  }

  public playGameOver(): void {
    const cadence = [392, 329.63, 246.94];
    cadence.forEach((freq, idx) => {
      this.playTone({
        startFreq: freq,
        endFreq: idx === cadence.length - 1 ? 185 : undefined,
        duration: idx === cadence.length - 1 ? 0.42 : 0.18,
        delay: idx * 0.15,
        type: 'triangle',
        gain: 0.22,
      });
    });
  }

  public destroy(): void {
    this.stopMusicLoop();
    this.detachUnlockListeners();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibilityChange);
    }
    if (this.ctx) {
      this.ctx.removeEventListener?.('statechange', this.handleContextStateChange);
      void this.ctx.close();
      this.ctx = null;
      this.sfxGain = null;
      this.musicGain = null;
      this.musicFilter = null;
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      return this.ctx;
    }

    const ctx = this.createAudioContext();
    if (!ctx) {
      return null;
    }

    const sfxGain = ctx.createGain();
    const musicGain = ctx.createGain();
    const musicFilter = ctx.createBiquadFilter();

    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 1050;
    musicFilter.Q.value = 0.7;

    sfxGain.gain.value = this.sfxVolume;
    musicGain.gain.value = this.getEffectiveMusicGain();

    sfxGain.connect(ctx.destination);
    musicFilter.connect(musicGain);
    musicGain.connect(ctx.destination);

    ctx.addEventListener?.('statechange', this.handleContextStateChange);

    this.ctx = ctx;
    this.sfxGain = sfxGain;
    this.musicGain = musicGain;
    this.musicFilter = musicFilter;
    return ctx;
  }

  private getEffectiveMusicGain(): number {
    return this.musicVolume * (this.ducked ? 0.45 : 1);
  }

  private updateGains(): void {
    if (!this.ctx || !this.sfxGain || !this.musicGain) {
      return;
    }
    const now = this.ctx.currentTime;
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume, now, 0.02);
    this.musicGain.gain.setTargetAtTime(this.getEffectiveMusicGain(), now, 0.04);
  }

  private syncMusicPlayback(): void {
    const pageVisible = typeof document === 'undefined' || !document.hidden;
    if (this.ctx && this.ctx.state === 'running' && this.musicVolume > 0 && pageVisible) {
      this.startMusicLoop();
    } else {
      this.stopMusicLoop();
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimerId !== null) {
      return;
    }

    this.scheduleNextMusicStep();
    this.musicTimerId = setInterval(() => {
      this.scheduleNextMusicStep();
    }, STEP_DURATION_SECONDS * 1000);
  }

  private stopMusicLoop(): void {
    if (this.musicTimerId !== null) {
      clearInterval(this.musicTimerId);
      this.musicTimerId = null;
    }
  }

  private scheduleNextMusicStep(): void {
    if (!this.ctx || !this.musicFilter || this.ctx.state !== 'running' || this.musicVolume <= 0) {
      return;
    }

    const step = AMBIENT_LOOP[this.stepIndex % AMBIENT_LOOP.length];
    this.stepIndex = (this.stepIndex + 1) % AMBIENT_LOOP.length;

    const startTime = this.ctx.currentTime + 0.02;

    // Nota suave de arpegio
    this.scheduleMusicNote(step.melodyHz, startTime, 0.58, 'triangle', 0.085);

    // Bajo suave en el primer tiempo de cada compás
    if (step.bassHz) {
      this.scheduleMusicNote(step.bassHz, startTime, STEP_DURATION_SECONDS * 3.7, 'sine', 0.14);
    }
  }

  private scheduleMusicNote(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ): void {
    if (!this.ctx || !this.musicFilter) return;

    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    const attack = Math.min(0.06, duration * 0.25);
    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(env);
    env.connect(this.musicFilter);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  private playTone(options: {
    startFreq: number;
    endFreq?: number;
    duration: number;
    delay?: number;
    type: OscillatorType;
    gain: number;
  }): void {
    if (this.sfxVolume <= 0) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    if (ctx.state === 'suspended') {
      this.unlock();
    }

    const startTime = ctx.currentTime + (options.delay ?? 0);
    const osc = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = options.type;
    osc.frequency.setValueAtTime(options.startFreq, startTime);
    if (options.endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(options.endFreq, startTime + options.duration);
    }

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(options.gain, startTime + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + options.duration);

    osc.connect(env);
    env.connect(this.sfxGain);

    osc.start(startTime);
    osc.stop(startTime + options.duration + 0.02);
  }

  private attachUnlockListeners(): void {
    if (this.unlockListenersAttached || typeof window === 'undefined') {
      return;
    }
    this.unlockListenersAttached = true;
    for (const eventName of UNLOCK_EVENTS) {
      window.addEventListener(eventName, this.handleUserGestureUnlock, true);
    }
  }

  private detachUnlockListeners(): void {
    if (!this.unlockListenersAttached || typeof window === 'undefined') {
      return;
    }
    this.unlockListenersAttached = false;
    for (const eventName of UNLOCK_EVENTS) {
      window.removeEventListener(eventName, this.handleUserGestureUnlock, true);
    }
  }

  private notifyAutoplayState(): void {
    const blocked = this.isAutoplayBlocked();
    if (blocked !== this.lastReportedBlocked) {
      this.lastReportedBlocked = blocked;
      this.onAutoplayStateChange?.(blocked);
    }
  }

  private readonly handleUserGestureUnlock = (): void => {
    this.unlock();
  };

  private readonly handleContextStateChange = (): void => {
    if (this.ctx?.state === 'running') {
      this.detachUnlockListeners();
    }
    this.syncMusicPlayback();
    this.notifyAutoplayState();
  };

  private readonly handleVisibilityChange = (): void => {
    this.syncMusicPlayback();
  };
}

function createBrowserAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  return AudioCtx ? new AudioCtx() : null;
}
