import type { Bounds, Enemy, EnemyKind, PlayerState } from './types';

const ARENA_MARGIN = {
  top: 76,
  right: 22,
  bottom: 42,
  left: 22,
};

const MIN_PLAYER_SPAWN_DISTANCE = 180;
const CHASER_DETECTION_RADIUS = 210;
const PATROL_SPEED = 145;
const CHASER_ROAM_SPEED = 95;
const CHASER_PURSUIT_SPEED = 165;
const CHASER_STEER_RESPONSE = 5.5;

export class EnemyManager {
  private enemies: Enemy[] = [];
  private nextId = 1;

  public reset(): void {
    this.enemies = [];
  }

  public spawn(kind: EnemyKind, bounds: Bounds, player: Readonly<PlayerState>): Enemy | null {
    const radius = kind === 'patrol' ? 15 : 14;
    const speed = kind === 'patrol' ? PATROL_SPEED : CHASER_ROAM_SPEED;

    const minX = ARENA_MARGIN.left + radius;
    const maxX = bounds.width - ARENA_MARGIN.right - radius;
    const minY = ARENA_MARGIN.top + radius;
    const maxY = bounds.height - ARENA_MARGIN.bottom - radius;

    if (maxX <= minX || maxY <= minY) {
      return null;
    }

    const playerCenterX = player.x + player.size / 2;
    const playerCenterY = player.y + player.size / 2;

    let chosenX = minX;
    let chosenY = minY;
    let bestDistance = -1;

    // Busca una posición alejada del jugador para evitar impactos injustos al aparecer
    const maxAttempts = 30;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const candidateX = minX + Math.random() * (maxX - minX);
      const candidateY = minY + Math.random() * (maxY - minY);
      const distToPlayer = Math.hypot(candidateX - playerCenterX, candidateY - playerCenterY);

      if (distToPlayer > bestDistance) {
        bestDistance = distToPlayer;
        chosenX = candidateX;
        chosenY = candidateY;
      }

      if (distToPlayer >= MIN_PLAYER_SPAWN_DISTANCE) {
        break;
      }
    }

    const initialAngle = Math.random() * Math.PI * 2;
    const enemy: Enemy = {
      id: this.nextId++,
      x: chosenX,
      y: chosenY,
      vx: Math.cos(initialAngle) * speed,
      vy: Math.sin(initialAngle) * speed,
      radius,
      speed,
      kind,
      angle: initialAngle,
      age: 0,
      chasing: false,
    };

    this.enemies.push(enemy);
    return enemy;
  }

  public update(dt: number, bounds: Bounds, player: Readonly<PlayerState>): void {
    const playerCenterX = player.x + player.size / 2;
    const playerCenterY = player.y + player.size / 2;

    for (const enemy of this.enemies) {
      enemy.age += dt;

      if (enemy.kind === 'chaser') {
        const dx = playerCenterX - enemy.x;
        const dy = playerCenterY - enemy.y;
        const dist = Math.hypot(dx, dy);

        if (dist <= CHASER_DETECTION_RADIUS && dist > 1) {
          enemy.chasing = true;
          const desiredVx = (dx / dist) * CHASER_PURSUIT_SPEED;
          const desiredVy = (dy / dist) * CHASER_PURSUIT_SPEED;
          const blend = 1 - Math.exp(-CHASER_STEER_RESPONSE * dt);
          enemy.vx += (desiredVx - enemy.vx) * blend;
          enemy.vy += (desiredVy - enemy.vy) * blend;
        } else {
          enemy.chasing = false;
          // Regresa gradualmente a la velocidad de patrulla si el jugador escapa
          const currentSpeed = Math.hypot(enemy.vx, enemy.vy);
          if (currentSpeed > 0.001) {
            const targetSpeed = CHASER_ROAM_SPEED;
            const adjusted = currentSpeed + (targetSpeed - currentSpeed) * (1 - Math.exp(-3 * dt));
            enemy.vx = (enemy.vx / currentSpeed) * adjusted;
            enemy.vy = (enemy.vy / currentSpeed) * adjusted;
          }
        }
      }

      enemy.x += enemy.vx * dt;
      enemy.y += enemy.vy * dt;

      const minX = ARENA_MARGIN.left + enemy.radius;
      const maxX = bounds.width - ARENA_MARGIN.right - enemy.radius;
      const minY = ARENA_MARGIN.top + enemy.radius;
      const maxY = bounds.height - ARENA_MARGIN.bottom - enemy.radius;

      // Rebote limpio en los bordes de la arena
      if (enemy.x < minX) {
        enemy.x = minX;
        enemy.vx = Math.abs(enemy.vx);
      } else if (enemy.x > maxX) {
        enemy.x = maxX;
        enemy.vx = -Math.abs(enemy.vx);
      }

      if (enemy.y < minY) {
        enemy.y = minY;
        enemy.vy = Math.abs(enemy.vy);
      } else if (enemy.y > maxY) {
        enemy.y = maxY;
        enemy.vy = -Math.abs(enemy.vy);
      }

      if (enemy.kind === 'chaser') {
        enemy.angle = Math.atan2(enemy.vy, enemy.vx);
      } else {
        enemy.angle += 2.6 * dt;
      }
    }
  }

  public getAll(): readonly Enemy[] {
    return this.enemies;
  }

  public get count(): number {
    return this.enemies.length;
  }
}
