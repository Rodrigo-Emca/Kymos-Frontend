import { KYMOS_PALETTE } from '../../config/theme';
import { SCENE_WIDTH } from './constants';
import type { Bird, Cloud, Star } from './particles';

export function drawSky(ctx: CanvasRenderingContext2D): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 355);
  skyGrad.addColorStop(0.0, KYMOS_PALETTE.skyDusk);
  skyGrad.addColorStop(0.24, '#473659');
  skyGrad.addColorStop(0.48, '#7A516A');
  skyGrad.addColorStop(0.7, '#C47768');
  skyGrad.addColorStop(0.88, '#EDA973');
  skyGrad.addColorStop(1.0, KYMOS_PALETTE.sunGlow);

  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, SCENE_WIDTH, 380);
}

export function drawStarsAndSun(
  ctx: CanvasRenderingContext2D,
  stars: readonly Star[],
  elapsed: number
): void {
  for (const star of stars) {
    const pulse = 0.4 + 0.6 * Math.sin(elapsed * 1.3 + star.phase);
    ctx.fillStyle = `rgba(250, 241, 223, ${(pulse * 0.78).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
    ctx.fill();
  }

  const sunX = 435;
  const sunY = 308;

  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 210);
  glow.addColorStop(0.0, 'rgba(255, 244, 214, 0.92)');
  glow.addColorStop(0.18, 'rgba(252, 224, 165, 0.56)');
  glow.addColorStop(0.48, 'rgba(237, 169, 115, 0.22)');
  glow.addColorStop(1.0, 'rgba(237, 169, 115, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF5DC';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
  ctx.fill();
}

export function drawClouds(ctx: CanvasRenderingContext2D, clouds: readonly Cloud[]): void {
  for (const cloud of clouds) {
    ctx.save();
    ctx.translate(cloud.x, cloud.y);
    ctx.scale(cloud.scale, cloud.scale);

    ctx.fillStyle = `rgba(128, 84, 106, ${(cloud.alpha * 0.55).toFixed(2)})`;
    for (const p of cloud.puffs) {
      ctx.beginPath();
      ctx.ellipse(p.dx + 4, p.dy + 5, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = `rgba(247, 208, 172, ${(cloud.alpha * 0.78).toFixed(2)})`;
    for (const p of cloud.puffs) {
      ctx.beginPath();
      ctx.ellipse(p.dx, p.dy, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = `rgba(255, 232, 186, ${(cloud.alpha * 0.65).toFixed(2)})`;
    for (const p of cloud.puffs) {
      ctx.beginPath();
      ctx.ellipse(p.dx, p.dy + p.ry * 0.42, p.rx * 0.78, p.ry * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export function drawBirds(ctx: CanvasRenderingContext2D, birds: readonly Bird[]): void {
  ctx.strokeStyle = 'rgba(65, 45, 68, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';

  for (const bird of birds) {
    const flap = Math.sin(bird.wingPhase) * 3.2 * bird.scale;
    const w = 6.5 * bird.scale;
    ctx.beginPath();
    ctx.moveTo(bird.x - w, bird.y + flap);
    ctx.quadraticCurveTo(bird.x - w * 0.45, bird.y - 2.8 * bird.scale, bird.x, bird.y);
    ctx.quadraticCurveTo(bird.x + w * 0.45, bird.y - 2.8 * bird.scale, bird.x + w, bird.y + flap);
    ctx.stroke();
  }
}
