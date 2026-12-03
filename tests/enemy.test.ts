import { describe, expect, it } from 'vitest';
import { EnemyManager } from '../src/enemy';
import { Player } from '../src/player';
import type { Bounds } from '../src/types';

const BOUNDS: Bounds = { width: 800, height: 540 };

describe('EnemyManager', () => {
  it('genera enemigos respetando distancia segura respecto al jugador', () => {
    const manager = new EnemyManager();
    const player = new Player(BOUNDS);
    const pState = player.getState();
    const playerCenterX = pState.x + pState.size / 2;
    const playerCenterY = pState.y + pState.size / 2;

    for (let i = 0; i < 10; i++) {
      const enemy = manager.spawn(i % 2 === 0 ? 'patrol' : 'chaser', BOUNDS, pState);
      expect(enemy).not.toBeNull();
      if (!enemy) continue;

      const dist = Math.hypot(enemy.x - playerCenterX, enemy.y - playerCenterY);
      expect(dist).toBeGreaterThanOrEqual(175);
    }
  });

  it('hace rebotar a los enemigos patrulleros dentro de los límites de la arena', () => {
    const manager = new EnemyManager();
    const player = new Player(BOUNDS);
    const enemy = manager.spawn('patrol', BOUNDS, player.getState());
    expect(enemy).not.toBeNull();
    if (!enemy) return;

    // Simula varios segundos de movimiento
    for (let i = 0; i < 300; i++) {
      manager.update(1 / 60, BOUNDS, player.getState());
      expect(enemy.x).toBeGreaterThanOrEqual(22 + enemy.radius);
      expect(enemy.x).toBeLessThanOrEqual(BOUNDS.width - 22 - enemy.radius);
      expect(enemy.y).toBeGreaterThanOrEqual(76 + enemy.radius);
      expect(enemy.y).toBeLessThanOrEqual(BOUNDS.height - 42 - enemy.radius);
    }
  });

  it('activa la persecución en el cazador cuando el jugador entra en su rango y se acerca', () => {
    const manager = new EnemyManager();
    const player = new Player(BOUNDS);
    const enemy = manager.spawn('chaser', BOUNDS, player.getState());
    expect(enemy).not.toBeNull();
    if (!enemy) return;

    const pState = player.getState();
    const playerCenterX = pState.x + pState.size / 2;
    const playerCenterY = pState.y + pState.size / 2;

    // Ubica al cazador dentro del rango de detección (140 px a la izquierda del jugador)
    enemy.x = playerCenterX - 140;
    enemy.y = playerCenterY;
    enemy.vx = -50;
    enemy.vy = 0;

    const initialDistance = Math.hypot(playerCenterX - enemy.x, playerCenterY - enemy.y);
    for (let i = 0; i < 30; i++) {
      manager.update(1 / 60, BOUNDS, pState);
    }

    const finalDistance = Math.hypot(playerCenterX - enemy.x, playerCenterY - enemy.y);
    expect(enemy.chasing).toBe(true);
    expect(finalDistance).toBeLessThan(initialDistance);

    manager.reset();
    expect(manager.count).toBe(0);
  });
});
