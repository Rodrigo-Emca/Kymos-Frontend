import type { ActivePowerUps, Bounds, PlayerState, PowerUp, PowerUpKind } from './types';

const SPAWN_MARGIN = {
  top: 86,
  right: 42,
  bottom: 52,
  left: 42,
};

const MIN_PLAYER_DISTANCE = 120;
const POWERUP_RADIUS = 15;
const POWERUP_LIFETIME_SECONDS = 10;

export const MAGNET_DURATION_SECONDS = 6;
export const SPEED_DURATION_SECONDS = 5;
export const SPEED_BOOST_MULTIPLIER = 1.4;
export const MAGNET_PULL_RANGE = 175;
export const MAGNET_PULL_SPEED = 290;

const POWERUP_KINDS: readonly PowerUpKind[] = ['shield', 'magnet', 'speed'];

export class PowerUpManager {
  private items: PowerUp[] = [];
  private active: ActivePowerUps = {
    shield: false,
    magnetRemaining: 0,
    speedRemaining: 0,
  };
  private nextId = 1;

  public reset(): void {
    this.items = [];
    this.active = {
      shield: false,
      magnetRemaining: 0,
      speedRemaining: 0,
    };
  }

  public spawnRandom(bounds: Bounds, player: Readonly<PlayerState>, forcedKind?: PowerUpKind): PowerUp | null {
    const kind =
      forcedKind ?? POWERUP_KINDS[Math.floor(Math.random() * POWERUP_KINDS.length)];

    const minX = SPAWN_MARGIN.left + POWERUP_RADIUS;
    const maxX = bounds.width - SPAWN_MARGIN.right - POWERUP_RADIUS;
    const minY = SPAWN_MARGIN.top + POWERUP_RADIUS;
    const maxY = bounds.height - SPAWN_MARGIN.bottom - POWERUP_RADIUS;

    if (maxX <= minX || maxY <= minY) {
      return null;
    }

    const playerCenterX = player.x + player.size / 2;
    const playerCenterY = player.y + player.size / 2;

    let chosenX = minX;
    let chosenY = minY;

    for (let attempt = 0; attempt < 20; attempt++) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);
      chosenX = candidateX;
      chosenY = candidateY;

      if (Math.hypot(candidateX - playerCenterX, candidateY - playerCenterY) >= MIN_PLAYER_DISTANCE) {
        break;
      }
    }

    const powerUp: PowerUp = {
      id: this.nextId++,
      x: chosenX,
      y: chosenY,
      radius: POWERUP_RADIUS,
      kind,
      age: 0,
      lifetime: POWERUP_LIFETIME_SECONDS,
    };

    this.items.push(powerUp);
    return powerUp;
  }

  public update(dt: number): void {
    for (const item of this.items) {
      item.age += dt;
    }
    this.items = this.items.filter((item) => item.age < item.lifetime);

    if (this.active.magnetRemaining > 0) {
      this.active.magnetRemaining = Math.max(0, this.active.magnetRemaining - dt);
    }
    if (this.active.speedRemaining > 0) {
      this.active.speedRemaining = Math.max(0, this.active.speedRemaining - dt);
    }
  }

  public activate(kind: PowerUpKind): void {
    switch (kind) {
      case 'shield':
        this.active.shield = true;
        break;
      case 'magnet':
        this.active.magnetRemaining = MAGNET_DURATION_SECONDS;
        break;
      case 'speed':
        this.active.speedRemaining = SPEED_DURATION_SECONDS;
        break;
    }
  }

  public consumeShield(): boolean {
    if (!this.active.shield) {
      return false;
    }
    this.active.shield = false;
    return true;
  }

  public removeById(id: number): void {
    this.items = this.items.filter((item) => item.id !== id);
  }

  public getSpeedMultiplier(): number {
    return this.active.speedRemaining > 0 ? SPEED_BOOST_MULTIPLIER : 1;
  }

  public hasMagnet(): boolean {
    return this.active.magnetRemaining > 0;
  }

  public getActiveState(): Readonly<ActivePowerUps> {
    return { ...this.active };
  }

  public getAll(): readonly PowerUp[] {
    return this.items;
  }

  public get count(): number {
    return this.items.length;
  }
}
