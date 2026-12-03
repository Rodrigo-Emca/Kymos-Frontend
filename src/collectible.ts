import type { Bounds, Collectible, CollectibleKind, PlayerState } from './types';

const SPAWN_MARGIN = {
  top: 78,
  right: 36,
  bottom: 48,
  left: 36,
};

const MIN_PLAYER_DISTANCE = 90;
const MIN_ITEM_SPACING = 44;

export class CollectibleManager {
  private items: Collectible[] = [];
  private nextId = 1;

  public reset(): void {
    this.items = [];
  }

  public update(dt: number): void {
    for (const item of this.items) {
      item.age += dt;
    }
  }

  /**
   * Atrae suavemente los recolectables cercanos hacia el objetivo (efecto del power-up Imán).
   */
  public pullToward(
    targetX: number,
    targetY: number,
    range: number,
    pullSpeed: number,
    dt: number
  ): void {
    for (const item of this.items) {
      const dx = targetX - item.x;
      const dy = targetY - item.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 1 && dist <= range) {
        const step = Math.min(dist, pullSpeed * dt);
        item.x += (dx / dist) * step;
        item.y += (dy / dist) * step;
      }
    }
  }

  public spawnRandom(bounds: Bounds, player: Readonly<PlayerState>): Collectible | null {
    const kind: CollectibleKind = Math.random() < 0.2 ? 'bonus' : 'normal';
    const radius = kind === 'bonus' ? 10 : 12;
    const points = kind === 'bonus' ? 25 : 10;

    const minX = SPAWN_MARGIN.left + radius;
    const maxX = bounds.width - SPAWN_MARGIN.right - radius;
    const minY = SPAWN_MARGIN.top + radius;
    const maxY = bounds.height - SPAWN_MARGIN.bottom - radius;

    if (maxX <= minX || maxY <= minY) {
      return null;
    }

    const playerCenterX = player.x + player.size / 2;
    const playerCenterY = player.y + player.size / 2;

    let chosenX = minX;
    let chosenY = minY;

    // Intenta encontrar una posición libre lejos del jugador y de otros objetos
    const maxAttempts = 25;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);

      chosenX = candidateX;
      chosenY = candidateY;

      const distToPlayer = Math.hypot(candidateX - playerCenterX, candidateY - playerCenterY);
      if (distToPlayer < MIN_PLAYER_DISTANCE) {
        continue;
      }

      const overlapsOther = this.items.some(
        (existing) => Math.hypot(candidateX - existing.x, candidateY - existing.y) < MIN_ITEM_SPACING
      );
      if (!overlapsOther) {
        break;
      }
    }

    const collectible: Collectible = {
      id: this.nextId++,
      x: chosenX,
      y: chosenY,
      radius,
      points,
      kind,
      age: 0,
    };

    this.items.push(collectible);
    return collectible;
  }

  public removeById(id: number): void {
    this.items = this.items.filter((item) => item.id !== id);
  }

  public getAll(): readonly Collectible[] {
    return this.items;
  }

  public get count(): number {
    return this.items.length;
  }
}
