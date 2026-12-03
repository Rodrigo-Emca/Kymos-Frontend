import type { Bounds, PlayerState, Vector2 } from './types';

const INITIAL_ANGLE = -Math.PI / 2; // Mirando hacia arriba al iniciar
const TURN_RESPONSE = 18; // Rapidez de giro suave hacia la dirección de movimiento
const WALK_CYCLE_RATE = 12;

/**
 * Normaliza un ángulo en radianes al rango (-PI, PI] para elegir siempre el giro más corto.
 */
export function normalizeAngle(radians: number): number {
  let angle = radians;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle <= -Math.PI) angle += Math.PI * 2;
  return angle;
}

export class Player {
  private state: PlayerState;

  constructor(bounds: Bounds, size = 42, speed = 320) {
    this.state = {
      x: (bounds.width - size) / 2,
      y: (bounds.height - size) / 2,
      size,
      speed,
      vx: 0,
      vy: 0,
      angle: INITIAL_ANGLE,
      walkCycle: 0,
    };
  }

  public reset(bounds: Bounds): void {
    this.state.x = (bounds.width - this.state.size) / 2;
    this.state.y = (bounds.height - this.state.size) / 2;
    this.state.vx = 0;
    this.state.vy = 0;
    this.state.angle = INITIAL_ANGLE;
    this.state.walkCycle = 0;
  }

  public update(dt: number, direction: Vector2, bounds: Bounds, speedMultiplier = 1): void {
    const effectiveSpeed = this.state.speed * speedMultiplier;
    this.state.vx = direction.x * effectiveSpeed;
    this.state.vy = direction.y * effectiveSpeed;

    this.state.x += this.state.vx * dt;
    this.state.y += this.state.vy * dt;

    // Rota suavemente hacia la dirección de movimiento siguiendo el camino más corto
    if (direction.x !== 0 || direction.y !== 0) {
      const targetAngle = Math.atan2(direction.y, direction.x);
      const deltaAngle = normalizeAngle(targetAngle - this.state.angle);
      const blend = 1 - Math.exp(-TURN_RESPONSE * dt);

      this.state.angle =
        Math.abs(deltaAngle) < 0.005
          ? targetAngle
          : normalizeAngle(this.state.angle + deltaAngle * blend);
      this.state.walkCycle += WALK_CYCLE_RATE * dt;
    }

    // Mantiene al personaje estrictamente dentro de los límites de la pantalla
    const maxX = bounds.width - this.state.size;
    const maxY = bounds.height - this.state.size;

    if (this.state.x < 0) this.state.x = 0;
    if (this.state.x > maxX) this.state.x = maxX;
    if (this.state.y < 0) this.state.y = 0;
    if (this.state.y > maxY) this.state.y = maxY;
  }

  /**
   * Detecta colisión precisa entre la caja del jugador (AABB) y un círculo recolectable.
   */
  public intersectsCircle(cx: number, cy: number, radius: number): boolean {
    const closestX = Math.max(this.state.x, Math.min(cx, this.state.x + this.state.size));
    const closestY = Math.max(this.state.y, Math.min(cy, this.state.y + this.state.size));

    const dx = cx - closestX;
    const dy = cy - closestY;

    return dx * dx + dy * dy <= radius * radius;
  }

  public getState(): Readonly<PlayerState> {
    return this.state;
  }
}
