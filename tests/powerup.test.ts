import { describe, expect, it } from 'vitest';
import { CollectibleManager } from '../src/collectible';
import { Player } from '../src/player';
import {
  MAGNET_DURATION_SECONDS,
  PowerUpManager,
  SPEED_BOOST_MULTIPLIER,
  SPEED_DURATION_SECONDS,
} from '../src/powerup';
import type { Bounds } from '../src/types';

const BOUNDS: Bounds = { width: 800, height: 540 };

describe('PowerUpManager', () => {
  it('genera power-ups y los expira automáticamente al superar su tiempo de vida', () => {
    const manager = new PowerUpManager();
    const player = new Player(BOUNDS);

    const spawned = manager.spawnRandom(BOUNDS, player.getState(), 'shield');
    expect(spawned).not.toBeNull();
    expect(manager.count).toBe(1);

    manager.update(5);
    expect(manager.count).toBe(1);

    manager.update(6);
    expect(manager.count).toBe(0);
  });

  it('gestiona escudo consumible y temporizadores de Imán y Turbo', () => {
    const manager = new PowerUpManager();

    expect(manager.consumeShield()).toBe(false);
    expect(manager.getSpeedMultiplier()).toBe(1);
    expect(manager.hasMagnet()).toBe(false);

    manager.activate('shield');
    manager.activate('magnet');
    manager.activate('speed');

    expect(manager.getActiveState().shield).toBe(true);
    expect(manager.hasMagnet()).toBe(true);
    expect(manager.getSpeedMultiplier()).toBe(SPEED_BOOST_MULTIPLIER);

    // Consumir escudo solo absorbe un impacto
    expect(manager.consumeShield()).toBe(true);
    expect(manager.consumeShield()).toBe(false);

    // Avanzar tiempo hasta que expire Turbo pero siga Imán
    manager.update(SPEED_DURATION_SECONDS + 0.1);
    expect(manager.getSpeedMultiplier()).toBe(1);
    expect(manager.hasMagnet()).toBe(true);

    // Avanzar hasta que expire Imán
    manager.update(MAGNET_DURATION_SECONDS);
    expect(manager.hasMagnet()).toBe(false);
  });

  it('atrae objetos cercanos hacia el jugador mediante CollectibleManager.pullToward', () => {
    const collectibles = new CollectibleManager();
    const player = new Player(BOUNDS);
    const item = collectibles.spawnRandom(BOUNDS, player.getState());
    expect(item).not.toBeNull();
    if (!item) return;

    item.x = 300;
    item.y = 200;

    collectibles.pullToward(400, 200, 175, 200, 0.25);
    expect(item.x).toBeCloseTo(350);
    expect(item.y).toBeCloseTo(200);
  });
});
