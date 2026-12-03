import { drawCharacter } from './character-art';
import { getCharacterById } from './characters';
import type {
  ActivePowerUps,
  CharacterId,
  Collectible,
  Enemy,
  FloatingText,
  GameSnapshot,
  PlayerState,
  PowerUp,
} from './types';

export class Renderer {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private logicalWidth: number;
  private logicalHeight: number;

  constructor(canvas: HTMLCanvasElement, logicalWidth: number, logicalHeight: number) {
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('No se pudo obtener el contexto 2D del canvas.');
    }

    this.canvas = canvas;
    this.ctx = context;
    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;

    this.configureCanvasResolution();
  }

  public configureCanvasResolution(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.logicalWidth * dpr);
    this.canvas.height = Math.round(this.logicalHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public render(snapshot: GameSnapshot): void {
    const { ctx } = this;
    ctx.save();

    if (snapshot.screenShake > 0) {
      const intensity = Math.min(1, snapshot.screenShake / 0.28) * 5;
      const offsetX = (Math.random() * 2 - 1) * intensity;
      const offsetY = (Math.random() * 2 - 1) * intensity;
      ctx.translate(offsetX, offsetY);
    }

    this.drawBackground(snapshot.bounds.width, snapshot.bounds.height);
    this.drawCollectibles(snapshot.collectibles);
    this.drawPowerUps(snapshot.powerUps);
    this.drawEnemies(snapshot.enemies);
    this.drawPlayer(
      snapshot.player,
      snapshot.characterId,
      snapshot.activePowerUps,
      snapshot.invulnerable,
      snapshot.invulnerabilityTimer,
      snapshot.elapsedTime
    );
    this.drawFloatingTexts(snapshot.floatingTexts);

    ctx.restore();
  }

  private drawBackground(width: number, height: number): void {
    const { ctx } = this;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-8, -8, width + 16, height + 16);

    // Cuadrícula sutil para referencia espacial del movimiento
    const gridSize = 40;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = gridSize; x < width; x += gridSize) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }

    for (let y = gridSize; y < height; y += gridSize) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }

    ctx.stroke();
  }

  private drawCollectibles(collectibles: readonly Collectible[]): void {
    const { ctx } = this;

    for (const item of collectibles) {
      const pulse = 1 + Math.sin(item.age * 5) * 0.12;
      const isBonus = item.kind === 'bonus';
      const baseColor = isBonus ? '#facc15' : '#34d399';
      const glowColor = isBonus ? 'rgba(250, 204, 21, 0.22)' : 'rgba(52, 211, 153, 0.2)';

      // Halo pulsante
      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(item.x, item.y, item.radius * 1.65 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Forma geométrica principal
      ctx.fillStyle = baseColor;
      if (isBonus) {
        const half = item.radius * pulse;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(Math.PI / 4 + item.age * 1.5);
        ctx.fillRect(-half, -half, half * 2, half * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(item.x, item.y, item.radius * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      // Brillo interior
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(item.x - item.radius * 0.25, item.y - item.radius * 0.25, item.radius * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawPowerUps(powerUps: readonly PowerUp[]): void {
    const { ctx } = this;

    for (const item of powerUps) {
      const remaining = item.lifetime - item.age;
      // Parpadeo suave en los últimos 2.5 s antes de desaparecer
      if (remaining < 2.5 && Math.floor(item.age * 10) % 2 === 0) {
        continue;
      }

      const pulse = 1 + Math.sin(item.age * 6) * 0.1;
      const color =
        item.kind === 'shield' ? '#38bdf8' : item.kind === 'magnet' ? '#c084fc' : '#facc15';

      ctx.save();
      ctx.translate(item.x, item.y);

      // Halo exterior
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(0, 0, item.radius * 1.65 * pulse, 0, Math.PI * 2);
      ctx.fill();

      // Base circular con borde brillante
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, item.radius * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Ícono vectorial interior
      ctx.fillStyle = color;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;

      if (item.kind === 'shield') {
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(6, -4);
        ctx.lineTo(5, 2);
        ctx.quadraticCurveTo(0, 7.5, 0, 7.5);
        ctx.quadraticCurveTo(0, 7.5, -5, 2);
        ctx.lineTo(-6, -4);
        ctx.closePath();
        ctx.fill();
      } else if (item.kind === 'magnet') {
        ctx.beginPath();
        ctx.arc(0, -1, 5.5, Math.PI, 0, false);
        ctx.lineTo(5.5, 5.5);
        ctx.moveTo(-5.5, -1);
        ctx.lineTo(-5.5, 5.5);
        ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-7, 3.5, 3, 2.5);
        ctx.fillRect(4, 3.5, 3, 2.5);
      } else {
        // Rayo de turbo
        ctx.beginPath();
        ctx.moveTo(1.5, -7.5);
        ctx.lineTo(-5, 1);
        ctx.lineTo(0, 1);
        ctx.lineTo(-1.5, 7.5);
        ctx.lineTo(5, -1);
        ctx.lineTo(0, -1);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawEnemies(enemies: readonly Enemy[]): void {
    const { ctx } = this;

    for (const enemy of enemies) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);

      if (enemy.kind === 'patrol') {
        // Halo rojo sutil
        ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius * 1.45, 0, Math.PI * 2);
        ctx.fill();

        // Estrella giratoria con púas (Patrullero)
        ctx.save();
        ctx.rotate(enemy.angle);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        const spikes = 8;
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? enemy.radius * 1.15 : enemy.radius * 0.68;
          const a = (i * Math.PI) / spikes;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Núcleo con ojitos enojados
        ctx.fillStyle = '#881337';
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius * 0.62, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffe4e6';
        ctx.beginPath();
        ctx.arc(-4, -1.5, 2.4, 0, Math.PI * 2);
        ctx.arc(4, -1.5, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Cazador violeta: muestra anillo de alerta cuando está persiguiendo
        if (enemy.chasing) {
          const alertPulse = 1 + Math.sin(enemy.age * 14) * 0.14;
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.55)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, enemy.radius * 1.55 * alertPulse, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = enemy.chasing ? 'rgba(168, 85, 247, 0.28)' : 'rgba(168, 85, 247, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 0, enemy.radius * 1.35, 0, Math.PI * 2);
        ctx.fill();

        // Cuerpo direccional orientado hacia su velocidad/persecución
        ctx.rotate(enemy.angle);
        ctx.fillStyle = enemy.chasing ? '#c026d3' : '#9333ea';
        ctx.beginPath();
        ctx.moveTo(enemy.radius * 1.25, 0);
        ctx.lineTo(-enemy.radius * 0.85, -enemy.radius * 0.9);
        ctx.lineTo(-enemy.radius * 0.45, 0);
        ctx.lineTo(-enemy.radius * 0.85, enemy.radius * 0.9);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Ojos brillantes orientados al frente
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(enemy.radius * 0.25, -4, 2.3, 0, Math.PI * 2);
        ctx.arc(enemy.radius * 0.25, 4, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawPlayer(
    player: Readonly<PlayerState>,
    characterId: CharacterId,
    activePowerUps: Readonly<ActivePowerUps>,
    invulnerable: boolean,
    invulnerabilityTimer: number,
    elapsedTime: number
  ): void {
    const { ctx } = this;
    const centerX = player.x + player.size / 2;
    const centerY = player.y + player.size / 2;
    const radius = player.size / 2;
    const accent = getCharacterById(characterId).accentColor;

    ctx.save();
    ctx.translate(centerX, centerY);

    // Anillo de atracción si Imán está activo
    if (activePowerUps.magnetRemaining > 0) {
      const wave = 1 + Math.sin(elapsedTime * 8) * 0.08;
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 2.15 * wave, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Aura dorada si Turbo está activo
    if (activePowerUps.speedRemaining > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Parpadeo visual durante la invulnerabilidad tras recibir daño
    if (invulnerable && Math.floor(invulnerabilityTimer * 14) % 2 === 0) {
      ctx.globalAlpha = 0.42;
    }

    // Halo suave bajo el personaje con el color de acento del animal
    ctx.save();
    ctx.globalAlpha *= 0.2;
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 1.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rota el personaje hacia la dirección de movimiento
    ctx.save();
    ctx.rotate(player.angle);
    drawCharacter(ctx, characterId, radius, player.walkCycle);
    ctx.restore();

    // Burbuja protectora de Escudo
    if (activePowerUps.shield) {
      const shieldPulse = 1 + Math.sin(elapsedTime * 7) * 0.05;
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.38 * shieldPulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawFloatingTexts(floatingTexts: readonly FloatingText[]): void {
    const { ctx } = this;

    ctx.font = '700 15px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (const item of floatingTexts) {
      const alpha = Math.max(0, item.life / item.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
      ctx.restore();
    }
  }
}
