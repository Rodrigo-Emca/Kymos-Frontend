import { describe, expect, it } from 'vitest';
import { normalizeAngle, Player } from '../src/player';
import type { Bounds } from '../src/types';

const BOUNDS: Bounds = { width: 800, height: 540 };

describe('Player', () => {
  it('inicia centrado dentro del área de juego', () => {
    const player = new Player(BOUNDS, 36, 320);
    const state = player.getState();

    expect(state.x).toBe((800 - 36) / 2);
    expect(state.y).toBe((540 - 36) / 2);
    expect(state.vx).toBe(0);
    expect(state.vy).toBe(0);
  });

  it('se desplaza proporcionalmente a la dirección, velocidad, multiplicador y dt', () => {
    const player = new Player(BOUNDS, 40, 200);
    const startX = player.getState().x;
    const startY = player.getState().y;

    player.update(0.5, { x: 1, y: -0.5 }, BOUNDS, 1.5);

    expect(player.getState().x).toBeCloseTo(startX + 150);
    expect(player.getState().y).toBeCloseTo(startY - 75);
  });

  it('mantiene al jugador estrictamente dentro de los cuatro bordes de la pantalla', () => {
    const player = new Player(BOUNDS, 40, 500);

    // Borde superior izquierdo
    player.update(10, { x: -1, y: -1 }, BOUNDS);
    expect(player.getState().x).toBe(0);
    expect(player.getState().y).toBe(0);

    // Borde inferior derecho
    player.update(10, { x: 1, y: 1 }, BOUNDS);
    expect(player.getState().x).toBe(BOUNDS.width - 40);
    expect(player.getState().y).toBe(BOUNDS.height - 40);
  });

  it('restaura posición central y velocidad cero al hacer reset', () => {
    const player = new Player(BOUNDS, 36, 320);
    player.update(1, { x: 1, y: 1 }, BOUNDS);

    player.reset(BOUNDS);
    const state = player.getState();

    expect(state.x).toBe((800 - 36) / 2);
    expect(state.y).toBe((540 - 36) / 2);
    expect(state.vx).toBe(0);
    expect(state.vy).toBe(0);
  });

  it('detecta colisiones círculo-cuadrado (AABB) correctamente', () => {
    const player = new Player(BOUNDS, 40, 300);
    const { x, y, size } = player.getState();

    // Centro del jugador
    expect(player.intersectsCircle(x + size / 2, y + size / 2, 10)).toBe(true);
    // Tocando exactamente el borde derecho
    expect(player.intersectsCircle(x + size + 10, y + size / 2, 10)).toBe(true);
    // Fuera de alcance
    expect(player.intersectsCircle(x + size + 12, y + size / 2, 10)).toBe(false);
  });

  it('rota hacia la dirección de movimiento y mantiene la orientación al detenerse', () => {
    const player = new Player(BOUNDS, 42, 320);

    // Arranca mirando hacia arriba (-PI/2)
    expect(player.getState().angle).toBeCloseTo(-Math.PI / 2);

    // Mover hacia la derecha (+X -> ángulo objetivo 0)
    for (let i = 0; i < 30; i++) {
      player.update(1 / 60, { x: 1, y: 0 }, BOUNDS);
    }
    expect(player.getState().angle).toBeCloseTo(0, 2);
    const cycleAfterMove = player.getState().walkCycle;
    expect(cycleAfterMove).toBeGreaterThan(0);

    // Al detenerse conserva el ángulo y no avanza la animación de caminar
    player.update(0.5, { x: 0, y: 0 }, BOUNDS);
    expect(player.getState().angle).toBeCloseTo(0, 2);
    expect(player.getState().walkCycle).toBe(cycleAfterMove);

    // Mover hacia abajo-izquierda (diagonal)
    for (let i = 0; i < 30; i++) {
      player.update(1 / 60, { x: -Math.SQRT1_2, y: Math.SQRT1_2 }, BOUNDS);
    }
    expect(player.getState().angle).toBeCloseTo((3 * Math.PI) / 4, 2);
  });

  it('normaliza ángulos al rango (-PI, PI] para girar por el camino más corto', () => {
    expect(normalizeAngle(Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2);
    expect(normalizeAngle(-Math.PI * 1.5)).toBeCloseTo(Math.PI / 2);
  });
});
