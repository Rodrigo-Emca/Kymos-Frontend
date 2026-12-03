import { describe, expect, it } from 'vitest';
import { CollectibleManager } from '../src/collectible';
import { Player } from '../src/player';
import type { Bounds } from '../src/types';

const BOUNDS: Bounds = { width: 800, height: 540 };

describe('CollectibleManager', () => {
  it('genera objetos recolectables dentro de los márgenes seguros de la pantalla', () => {
    const manager = new CollectibleManager();
    const player = new Player(BOUNDS);

    for (let i = 0; i < 30; i++) {
      const item = manager.spawnRandom(BOUNDS, player.getState());
      expect(item).not.toBeNull();
      if (!item) continue;

      expect(item.x).toBeGreaterThanOrEqual(36 + item.radius);
      expect(item.x).toBeLessThanOrEqual(BOUNDS.width - 36 - item.radius);
      expect(item.y).toBeGreaterThanOrEqual(78 + item.radius);
      expect(item.y).toBeLessThanOrEqual(BOUNDS.height - 48 - item.radius);

      if (item.kind === 'bonus') {
        expect(item.points).toBe(25);
        expect(item.radius).toBe(10);
      } else {
        expect(item.points).toBe(10);
        expect(item.radius).toBe(12);
      }
    }

    expect(manager.count).toBe(30);
  });

  it('incrementa la edad de los objetos en update y permite eliminarlos por id o reiniciar', () => {
    const manager = new CollectibleManager();
    const player = new Player(BOUNDS);

    const first = manager.spawnRandom(BOUNDS, player.getState());
    const second = manager.spawnRandom(BOUNDS, player.getState());
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();

    manager.update(0.25);
    expect(manager.getAll().every((item) => Math.abs(item.age - 0.25) < 1e-9)).toBe(true);

    if (first) {
      manager.removeById(first.id);
    }
    expect(manager.count).toBe(1);
    expect(manager.getAll()[0]?.id).toBe(second?.id);

    manager.reset();
    expect(manager.count).toBe(0);
  });
});
