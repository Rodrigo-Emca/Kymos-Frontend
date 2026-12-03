import { AudioManager } from './audio';
import { AudioSettingsStore } from './audio-settings';
import { DEFAULT_CHARACTER_ID } from './characters';
import { CollectibleManager } from './collectible';
import { EnemyManager } from './enemy';
import { InputManager } from './input';
import { Player } from './player';
import { MAGNET_PULL_RANGE, MAGNET_PULL_SPEED, PowerUpManager } from './powerup';
import { WinRecordStore } from './records';
import { Renderer } from './renderer';
import { ScreenState } from './screen-state';
import type {
  Bounds,
  CharacterId,
  FloatingText,
  GameConfig,
  GameSnapshot,
  HudState,
  PowerUpKind,
  Vector2,
} from './types';

const HIGH_SCORE_STORAGE_KEY = 'videojuego_2d_high_score';
const DAMAGE_INVULNERABILITY_SECONDS = 1.6;
const SHIELD_INVULNERABILITY_SECONDS = 1.2;

const DEFAULT_CONFIG: GameConfig = {
  width: 800,
  height: 540,
  targetFps: 60,
  targetScore: 200,
  maxLives: 3,
  maxCollectibles: 5,
  spawnIntervalSeconds: 1.6,
  powerUpIntervalSeconds: 8.5,
};

const POWERUP_LABELS: Record<PowerUpKind, { text: string; color: string }> = {
  shield: { text: '¡Escudo!', color: '#38bdf8' },
  magnet: { text: '¡Imán!', color: '#c084fc' },
  speed: { text: '¡Turbo!', color: '#facc15' },
};

export class Game {
  private readonly config: GameConfig;
  private readonly bounds: Bounds;
  private readonly fixedDt: number;
  private readonly player: Player;
  private readonly collectibles: CollectibleManager;
  private readonly enemies: EnemyManager;
  private readonly powerUps: PowerUpManager;
  private readonly input: InputManager;
  private readonly renderer: Renderer;
  private readonly screenState: ScreenState;
  private readonly winRecords: WinRecordStore;
  private readonly audioSettingsStore: AudioSettingsStore;
  private readonly audio: AudioManager;
  private readonly onHudUpdate: (hud: HudState) => void;
  private readonly onToggleFullscreen?: () => void;

  private floatingTexts: FloatingText[] = [];
  private selectedCharacter: CharacterId = DEFAULT_CHARACTER_ID;
  private score = 0;
  private highScore = 0;
  private collected = 0;
  private lives: number;
  private invulnerabilityTimer = 0;
  private screenShakeTimer = 0;
  private elapsedTime = 0;
  private lastDisplayedTenth = 0;
  private isNewBestTime = false;
  private spawnTimer = 0;
  private powerUpSpawnTimer = 0;
  private spawnedStage70 = false;
  private spawnedStage140 = false;

  private running = false;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private accumulator = 0;

  // Medición de FPS para el HUD
  private fps = 60;
  private fpsFrameCount = 0;
  private fpsElapsed = 0;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (hud: HudState) => void,
    partialConfig: Partial<GameConfig> = {},
    onToggleFullscreen?: () => void
  ) {
    this.config = { ...DEFAULT_CONFIG, ...partialConfig };
    this.bounds = { width: this.config.width, height: this.config.height };
    this.fixedDt = 1 / this.config.targetFps;
    this.lives = this.config.maxLives;
    this.onHudUpdate = onHudUpdate;
    this.onToggleFullscreen = onToggleFullscreen;

    this.highScore = this.loadHighScore();
    this.player = new Player(this.bounds);
    this.collectibles = new CollectibleManager();
    this.enemies = new EnemyManager();
    this.powerUps = new PowerUpManager();
    this.renderer = new Renderer(canvas, this.bounds.width, this.bounds.height);
    this.screenState = new ScreenState();
    this.winRecords = new WinRecordStore();
    this.audioSettingsStore = new AudioSettingsStore();
    this.audio = new AudioManager(this.audioSettingsStore.getSettings(), {
      onAutoplayStateChange: () => this.emitHudState(),
    });
    this.input = new InputManager({
      onTogglePause: () => this.togglePause(),
      onReset: () => this.reset(),
      onEscape: () => this.handleEscape(),
      onToggleFullscreen: () => this.onToggleFullscreen?.(),
    });

    this.spawnInitialWorld();
    this.emitHudState();
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.accumulator = 0;
    this.audio.unlock();
    this.emitHudState();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.input.destroy();
    this.audio.destroy();
  }

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public setTouchMovement(vector: Vector2): void {
    if (!this.screenState.isPlaying) {
      this.input.setTouchVector({ x: 0, y: 0 });
      return;
    }
    this.input.setTouchVector(vector);
  }

  public openCharacterSelect(): void {
    if (!this.screenState.openCharacterSelect()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public selectCharacter(characterId: CharacterId): void {
    if (this.selectedCharacter === characterId) {
      return;
    }
    this.selectedCharacter = characterId;
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public startNewGame(characterId?: CharacterId): void {
    if (characterId) {
      this.selectedCharacter = characterId;
    }
    this.audio.unlock();
    this.audio.setMusicDucked(false);
    this.audio.playStartGame();
    this.resetWorldState();
    this.input.clear();
    this.screenState.startNewGame();
    this.emitHudState();
  }

  public continueGame(): void {
    if (!this.screenState.continueGame()) {
      return;
    }
    this.audio.unlock();
    this.audio.setMusicDucked(false);
    this.audio.playUiClick();
    this.accumulator = 0;
    this.input.clear();
    this.emitHudState();
  }

  public openHowToPlay(): void {
    if (!this.screenState.openHowToPlay()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public openRecords(): void {
    if (!this.screenState.openRecords()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public openSettings(): void {
    if (!this.screenState.openSettings()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public closeHowToPlay(): void {
    if (!this.screenState.closeHowToPlay()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public closeMenuSubView(): void {
    if (!this.screenState.closeMenuSubView()) {
      return;
    }
    this.audio.unlock();
    this.audio.playUiClick();
    this.emitHudState();
  }

  public returnToMenu(): void {
    if (!this.screenState.returnToMenu()) {
      return;
    }
    this.audio.unlock();
    this.audio.setMusicDucked(false);
    this.audio.playUiClick();
    this.accumulator = 0;
    this.input.clear();
    this.emitHudState();
  }

  public setSfxVolume(volume: number): void {
    this.audio.unlock();
    const updated = this.audioSettingsStore.setSfxVolume(volume);
    this.audio.applySettings(updated);
    this.emitHudState();
  }

  public setMusicVolume(volume: number): void {
    this.audio.unlock();
    const updated = this.audioSettingsStore.setMusicVolume(volume);
    this.audio.applySettings(updated);
    this.emitHudState();
  }

  public previewSfx(): void {
    this.audio.unlock();
    this.audio.playSfxPreview();
  }

  public resetAudioSettings(): void {
    this.audio.unlock();
    const updated = this.audioSettingsStore.resetDefaults();
    this.audio.applySettings(updated);
    this.audio.playUiClick();
    this.emitHudState();
  }

  public togglePause(): void {
    if (!this.screenState.togglePause()) {
      return;
    }
    this.audio.unlock();
    this.audio.setMusicDucked(this.screenState.isPaused);
    this.audio.playPause(this.screenState.isPaused);
    this.accumulator = 0;
    this.emitHudState();
  }

  public pauseIfPlaying(): void {
    if (!this.screenState.isPlaying) {
      return;
    }
    this.togglePause();
  }

  public reset(): void {
    if (this.screenState.isMenu) {
      return;
    }
    this.audio.unlock();
    this.audio.setMusicDucked(false);
    this.audio.playStartGame();
    this.resetWorldState();
    this.input.clear();
    this.screenState.startNewGame();
    this.emitHudState();
  }

  private handleEscape(): void {
    if (this.screenState.closeMenuSubView()) {
      this.audio.playUiClick();
      this.emitHudState();
    }
  }

  private resetWorldState(): void {
    this.score = 0;
    this.collected = 0;
    this.lives = this.config.maxLives;
    this.invulnerabilityTimer = 0;
    this.screenShakeTimer = 0;
    this.elapsedTime = 0;
    this.lastDisplayedTenth = 0;
    this.isNewBestTime = false;
    this.spawnTimer = 0;
    this.powerUpSpawnTimer = 0;
    this.spawnedStage70 = false;
    this.spawnedStage140 = false;
    this.accumulator = 0;
    this.floatingTexts = [];

    this.player.reset(this.bounds);
    this.collectibles.reset();
    this.enemies.reset();
    this.powerUps.reset();
    this.spawnInitialWorld();
  }

  private readonly loop = (timestamp: number): void => {
    if (!this.running) return;

    // Limita el delta máximo a 100 ms para evitar saltos bruscos al volver de otra pestaña
    const frameDelta = Math.min((timestamp - this.lastTimestamp) / 1000, 0.1);
    this.lastTimestamp = timestamp;

    this.updateFpsCounter(frameDelta);

    if (this.screenState.isPlaying) {
      this.accumulator += frameDelta;

      // Bucle de simulación a paso fijo de 60 FPS (Input -> Update)
      while (this.accumulator >= this.fixedDt && this.screenState.isPlaying) {
        this.update(this.fixedDt);
        this.accumulator -= this.fixedDt;
      }
    }

    // Fase de dibujado desacoplada (Render)
    this.renderer.render(this.createSnapshot());

    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.elapsedTime += dt;

    if (this.invulnerabilityTimer > 0) {
      this.invulnerabilityTimer = Math.max(0, this.invulnerabilityTimer - dt);
    }
    if (this.screenShakeTimer > 0) {
      this.screenShakeTimer = Math.max(0, this.screenShakeTimer - dt);
    }

    let hudDirty = false;
    const currentTenth = Math.floor(this.elapsedTime * 10);
    if (currentTenth !== this.lastDisplayedTenth) {
      this.lastDisplayedTenth = currentTenth;
      hudDirty = true;
    }

    // 1. Power-ups activos y aparición periódica
    this.powerUps.update(dt);
    this.powerUpSpawnTimer += dt;
    if (this.powerUps.count === 0 && this.powerUpSpawnTimer >= this.config.powerUpIntervalSeconds) {
      this.powerUps.spawnRandom(this.bounds, this.player.getState());
      this.powerUpSpawnTimer = 0;
    }

    // 2. Input -> Movimiento del jugador (con multiplicador de velocidad si Turbo está activo)
    const direction = this.input.getMovementVector();
    this.player.update(dt, direction, this.bounds, this.powerUps.getSpeedMultiplier());

    const playerState = this.player.getState();
    const playerCenterX = playerState.x + playerState.size / 2;
    const playerCenterY = playerState.y + playerState.size / 2;

    // 3. Actualización, atracción magnética y generación de recolectables
    this.collectibles.update(dt);
    if (this.powerUps.hasMagnet()) {
      this.collectibles.pullToward(
        playerCenterX,
        playerCenterY,
        MAGNET_PULL_RANGE,
        MAGNET_PULL_SPEED,
        dt
      );
    }

    this.spawnTimer += dt;
    if (
      this.collectibles.count < this.config.maxCollectibles &&
      this.spawnTimer >= this.config.spawnIntervalSeconds
    ) {
      this.collectibles.spawnRandom(this.bounds, playerState);
      this.spawnTimer = 0;
    }

    // 4. Recolección de power-ups
    for (const powerUp of [...this.powerUps.getAll()]) {
      if (this.player.intersectsCircle(powerUp.x, powerUp.y, powerUp.radius)) {
        this.powerUps.removeById(powerUp.id);
        this.powerUps.activate(powerUp.kind);
        this.powerUpSpawnTimer = 0;
        this.audio.playPowerUp();

        const label = POWERUP_LABELS[powerUp.kind];
        this.floatingTexts.push({
          x: powerUp.x,
          y: powerUp.y - 8,
          text: label.text,
          color: label.color,
          life: 0.9,
          maxLife: 0.9,
        });
        hudDirty = true;
      }
    }

    // 5. Recolección de objetos, puntuación y condición de victoria
    for (const item of [...this.collectibles.getAll()]) {
      if (this.player.intersectsCircle(item.x, item.y, item.radius)) {
        this.collectibles.removeById(item.id);
        this.score += item.points;
        this.collected += 1;

        if (this.score > this.highScore) {
          this.highScore = this.score;
          this.saveHighScore(this.highScore);
        }

        this.floatingTexts.push({
          x: item.x,
          y: item.y - 6,
          text: `+${item.points}`,
          color: item.kind === 'bonus' ? '#facc15' : '#34d399',
          life: 0.7,
          maxLife: 0.7,
        });

        hudDirty = true;

        if (this.score >= this.config.targetScore) {
          this.handleVictory();
          return;
        }

        if (item.kind === 'bonus') {
          this.audio.playCollectBonus();
        } else {
          this.audio.playCollectNormal();
        }
      }
    }

    // Garantiza que siempre haya al menos un objeto disponible en pantalla
    if (this.collectibles.count === 0) {
      this.collectibles.spawnRandom(this.bounds, playerState);
      this.spawnTimer = 0;
    }

    // 6. Escalado progresivo de enemigos e IA
    if (this.score >= 70 && !this.spawnedStage70) {
      this.spawnedStage70 = true;
      const spawned = this.enemies.spawn('patrol', this.bounds, playerState);
      if (spawned) {
        this.floatingTexts.push({
          x: spawned.x,
          y: spawned.y - 16,
          text: '¡Más peligro!',
          color: '#fb7185',
          life: 1.0,
          maxLife: 1.0,
        });
      }
    }

    if (this.score >= 140 && !this.spawnedStage140) {
      this.spawnedStage140 = true;
      const spawned = this.enemies.spawn('chaser', this.bounds, playerState);
      if (spawned) {
        this.floatingTexts.push({
          x: spawned.x,
          y: spawned.y - 16,
          text: '¡Cazador!',
          color: '#c084fc',
          life: 1.0,
          maxLife: 1.0,
        });
      }
    }

    this.enemies.update(dt, this.bounds, playerState);

    // 7. Colisión con enemigos, escudo, vidas y Game Over
    if (this.invulnerabilityTimer <= 0) {
      for (const enemy of this.enemies.getAll()) {
        if (this.player.intersectsCircle(enemy.x, enemy.y, enemy.radius * 0.85)) {
          if (this.powerUps.consumeShield()) {
            this.invulnerabilityTimer = SHIELD_INVULNERABILITY_SECONDS;
            this.screenShakeTimer = 0.14;
            this.audio.playShieldBreak();
            this.floatingTexts.push({
              x: playerCenterX,
              y: playerState.y - 8,
              text: '¡Bloqueado!',
              color: '#38bdf8',
              life: 0.9,
              maxLife: 0.9,
            });
            hudDirty = true;
          } else {
            this.lives = Math.max(0, this.lives - 1);
            this.invulnerabilityTimer = DAMAGE_INVULNERABILITY_SECONDS;
            this.screenShakeTimer = 0.28;
            this.floatingTexts.push({
              x: playerCenterX,
              y: playerState.y - 8,
              text: '-1 ❤',
              color: '#fb7185',
              life: 0.95,
              maxLife: 0.95,
            });
            hudDirty = true;

            if (this.lives <= 0) {
              this.handleGameOver();
              return;
            }

            this.audio.playDamage();
          }
          break;
        }
      }
    }

    // 8. Actualización de textos flotantes de feedback
    for (const text of this.floatingTexts) {
      text.y -= 36 * dt;
      text.life -= dt;
    }
    this.floatingTexts = this.floatingTexts.filter((text) => text.life > 0);

    if (hudDirty) {
      this.emitHudState();
    }
  }

  private handleVictory(): void {
    const result = this.winRecords.recordVictory(this.score, this.elapsedTime);
    this.isNewBestTime = result.isNewBestTime;
    this.accumulator = 0;
    this.input.clear();
    this.audio.setMusicDucked(true);
    this.audio.playVictory();
    this.screenState.winGame();
    this.emitHudState();
  }

  private handleGameOver(): void {
    this.accumulator = 0;
    this.input.clear();
    this.audio.setMusicDucked(true);
    this.audio.playGameOver();
    this.screenState.loseGame();
    this.emitHudState();
  }

  private spawnInitialWorld(): void {
    const playerState = this.player.getState();
    const initialCount = Math.min(3, this.config.maxCollectibles);
    for (let i = 0; i < initialCount; i++) {
      this.collectibles.spawnRandom(this.bounds, playerState);
    }

    // Arranca con 1 enemigo patrullero y 1 cazador alejados del jugador
    this.enemies.spawn('patrol', this.bounds, playerState);
    this.enemies.spawn('chaser', this.bounds, playerState);
  }

  private updateFpsCounter(frameDelta: number): void {
    this.fpsFrameCount += 1;
    this.fpsElapsed += frameDelta;

    if (this.fpsElapsed >= 0.35) {
      const measuredFps = Math.round(this.fpsFrameCount / this.fpsElapsed);
      this.fpsFrameCount = 0;
      this.fpsElapsed = 0;

      if (measuredFps !== this.fps) {
        this.fps = measuredFps;
        this.emitHudState();
      }
    }
  }

  private createSnapshot(): GameSnapshot {
    return {
      bounds: this.bounds,
      player: this.player.getState(),
      characterId: this.selectedCharacter,
      invulnerable: this.invulnerabilityTimer > 0,
      invulnerabilityTimer: this.invulnerabilityTimer,
      screenShake: this.screenShakeTimer,
      collectibles: this.collectibles.getAll(),
      enemies: this.enemies.getAll(),
      powerUps: this.powerUps.getAll(),
      activePowerUps: this.powerUps.getActiveState(),
      floatingTexts: this.floatingTexts,
      paused: this.screenState.isPaused,
      elapsedTime: this.elapsedTime,
    };
  }

  private emitHudState(): void {
    const screenSnapshot = this.screenState.getSnapshot();
    this.onHudUpdate({
      screen: screenSnapshot.screen,
      menuView: screenSnapshot.menuView,
      canContinue: screenSnapshot.canContinue,
      selectedCharacter: this.selectedCharacter,
      score: this.score,
      targetScore: this.config.targetScore,
      highScore: this.highScore,
      collected: this.collected,
      lives: this.lives,
      maxLives: this.config.maxLives,
      activePowerUps: this.powerUps.getActiveState(),
      elapsedTime: this.elapsedTime,
      bestTimeSeconds: this.winRecords.getBestTimeSeconds(),
      isNewBestTime: this.isNewBestTime,
      winRecords: this.winRecords.getRecords(),
      topRecords: this.winRecords.getTopRecords(5),
      audioSettings: this.audioSettingsStore.getSettings(),
      audioBlocked: this.audio.isAutoplayBlocked(),
      fps: this.fps,
      paused: screenSnapshot.paused,
    });
  }

  private loadHighScore(): number {
    try {
      const raw = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
      const parsed = raw ? Number.parseInt(raw, 10) : 0;
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(value: number): void {
    try {
      window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
    } catch {
      // Ignora si el navegador bloquea localStorage
    }
  }
}
