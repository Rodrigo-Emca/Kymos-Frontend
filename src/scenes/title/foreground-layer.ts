import { SCENE_HEIGHT, SCENE_WIDTH } from './constants';
import type { Firefly, GrassBlade, SmokePuff } from './particles';

export function drawSmoke(ctx: CanvasRenderingContext2D, smoke: readonly SmokePuff[]): void {
  for (const puff of smoke) {
    const progress = puff.age / puff.maxAge;
    const alpha = Math.max(0, Math.sin(progress * Math.PI) * 0.34);
    const radius = 5 + progress * 18;
    const grad = ctx.createRadialGradient(puff.x, puff.y, 1, puff.x, puff.y, radius);
    grad.addColorStop(0, `rgba(250, 241, 223, ${alpha.toFixed(2)})`);
    grad.addColorStop(1, 'rgba(250, 241, 223, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawForegroundMeadow(
  ctx: CanvasRenderingContext2D,
  grassBlades: readonly GrassBlade[],
  elapsed: number
): void {
  const baseGrad = ctx.createLinearGradient(0, SCENE_HEIGHT - 36, 0, SCENE_HEIGHT);
  baseGrad.addColorStop(0, 'rgba(46, 66, 50, 0)');
  baseGrad.addColorStop(0.55, 'rgba(42, 60, 46, 0.86)');
  baseGrad.addColorStop(1, '#273A2E');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, SCENE_HEIGHT - 36, SCENE_WIDTH, 36);

  ctx.lineCap = 'round';
  for (const blade of grassBlades) {
    const sway = Math.sin(elapsed * 1.7 + blade.phase) * 3.2;
    const tipX = blade.x + blade.lean + sway;
    const tipY = blade.baseY - blade.height;

    ctx.strokeStyle = blade.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(blade.x, blade.baseY);
    ctx.quadraticCurveTo(blade.x + blade.lean * 0.4, blade.baseY - blade.height * 0.55, tipX, tipY);
    ctx.stroke();

    if (blade.flowerColor) {
      ctx.fillStyle = blade.flowerColor;
      ctx.beginPath();
      ctx.arc(tipX, tipY - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawFireflies(
  ctx: CanvasRenderingContext2D,
  fireflies: readonly Firefly[],
  elapsed: number
): void {
  for (const fly of fireflies) {
    const glow = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(elapsed * 2.0 + fly.phase), 2);

    const halo = ctx.createRadialGradient(fly.x, fly.y, 0.5, fly.x, fly.y, 11);
    halo.addColorStop(0, `rgba(255, 226, 152, ${(glow * 0.55).toFixed(2)})`);
    halo.addColorStop(1, 'rgba(255, 226, 152, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 246, 214, ${glow.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(fly.x, fly.y, fly.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawSubtlePixelGrain(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(250, 241, 223, 0.018)';
  for (let y = 0; y < SCENE_HEIGHT; y += 4) {
    ctx.fillRect(0, y, SCENE_WIDTH, 1);
  }
}
