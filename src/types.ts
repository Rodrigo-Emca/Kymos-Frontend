export interface Vector2 {
  x: number;
  y: number;
}

export interface Bounds {
  width: number;
  height: number;
}

export type CharacterId = 'penguin' | 'fox' | 'frog' | 'panda';

export interface PlayerState {
  x: number;
  y: number;
  size: number;
  speed: number;
  vx: number;
  vy: number;
  angle: number;
  walkCycle: number;
}

export type CollectibleKind = 'normal' | 'bonus';

export interface Collectible {
  id: number;
  x: number;
  y: number;
  radius: number;
  points: number;
  kind: CollectibleKind;
  age: number;
}

export type EnemyKind = 'patrol' | 'chaser';

export interface Enemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  speed: number;
  kind: EnemyKind;
  angle: number;
  age: number;
  chasing: boolean;
}

export type PowerUpKind = 'shield' | 'magnet' | 'speed';

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  radius: number;
  kind: PowerUpKind;
  age: number;
  lifetime: number;
}

export interface ActivePowerUps {
  shield: boolean;
  magnetRemaining: number;
  speedRemaining: number;
}

export interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export type GameScreen = 'menu' | 'playing' | 'paused' | 'victory' | 'gameover';

export type MenuView = 'main' | 'character-select' | 'how-to-play' | 'records' | 'settings';

export interface AudioSettings {
  sfxVolume: number;
  musicVolume: number;
}

export interface WinRecord {
  score: number;
  timeSeconds: number;
  completedAt: string;
}

export interface HudState {
  screen: GameScreen;
  menuView: MenuView;
  canContinue: boolean;
  selectedCharacter: CharacterId;
  score: number;
  targetScore: number;
  highScore: number;
  collected: number;
  lives: number;
  maxLives: number;
  activePowerUps: Readonly<ActivePowerUps>;
  elapsedTime: number;
  bestTimeSeconds: number | null;
  isNewBestTime: boolean;
  winRecords: readonly WinRecord[];
  topRecords: readonly WinRecord[];
  audioSettings: Readonly<AudioSettings>;
  audioBlocked: boolean;
  fps: number;
  paused: boolean;
}

export interface GameSnapshot {
  bounds: Readonly<Bounds>;
  player: Readonly<PlayerState>;
  characterId: CharacterId;
  invulnerable: boolean;
  invulnerabilityTimer: number;
  screenShake: number;
  collectibles: readonly Collectible[];
  enemies: readonly Enemy[];
  powerUps: readonly PowerUp[];
  activePowerUps: Readonly<ActivePowerUps>;
  floatingTexts: readonly FloatingText[];
  paused: boolean;
  elapsedTime: number;
}

export interface GameConfig {
  width: number;
  height: number;
  targetFps: number;
  targetScore: number;
  maxLives: number;
  maxCollectibles: number;
  spawnIntervalSeconds: number;
  powerUpIntervalSeconds: number;
}
