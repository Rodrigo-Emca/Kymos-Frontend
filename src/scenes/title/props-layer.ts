import { KYMOS_PALETTE } from '../../config/theme';
import { fillRoundRect } from './constants';

export function drawStoneArch(ctx: CanvasRenderingContext2D, elapsed: number): void {
  const cx = 178;
  const baseY = 404;
  const pulse = 0.65 + 0.35 * Math.sin(elapsed * 1.5);

  ctx.fillStyle = 'rgba(32, 46, 36, 0.36)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  const runeGlow = ctx.createRadialGradient(cx, baseY - 26, 2, cx, baseY - 26, 32);
  runeGlow.addColorStop(0, `rgba(255, 224, 150, ${(0.42 * pulse).toFixed(2)})`);
  runeGlow.addColorStop(1, 'rgba(255, 224, 150, 0)');
  ctx.fillStyle = runeGlow;
  ctx.beginPath();
  ctx.arc(cx, baseY - 26, 32, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#535B57';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(cx - 20, baseY);
  ctx.lineTo(cx - 20, baseY - 26);
  ctx.arc(cx, baseY - 26, 20, Math.PI, 0, false);
  ctx.lineTo(cx + 20, baseY);
  ctx.stroke();

  ctx.strokeStyle = '#899086';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - 19, baseY - 1);
  ctx.lineTo(cx - 19, baseY - 26);
  ctx.arc(cx, baseY - 26, 19, Math.PI, -0.15, false);
  ctx.stroke();

  ctx.fillStyle = '#6C8E5B';
  ctx.beginPath();
  ctx.ellipse(cx - 8, baseY - 45, 10, 4, -0.2, 0, Math.PI * 2);
  ctx.ellipse(cx + 9, baseY - 44, 8, 3.5, 0.25, 0, Math.PI * 2);
  ctx.fill();

  const floatY = Math.sin(elapsed * 1.9) * 3.5;
  ctx.fillStyle = KYMOS_PALETTE.parchment;
  ctx.beginPath();
  ctx.arc(cx, baseY - 24 + floatY, 2.8, 0, Math.PI * 2);
  ctx.fill();
}

export function drawGardenPatch(ctx: CanvasRenderingContext2D, elapsed: number): void {
  const gx = 598;
  const gy = 402;

  ctx.fillStyle = '#5F4133';
  fillRoundRect(ctx, gx, gy, 84, 24, 7);
  ctx.fillStyle = '#73503E';
  fillRoundRect(ctx, gx + 3, gy + 2, 78, 19, 5);

  ctx.strokeStyle = 'rgba(62, 39, 29, 0.65)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 2; row += 1) {
    const ry = gy + 8 + row * 8;
    ctx.beginPath();
    ctx.moveTo(gx + 7, ry);
    ctx.lineTo(gx + 77, ry);
    ctx.stroke();
  }

  const sway = Math.sin(elapsed * 2.1) * 1.2;
  for (let i = 0; i < 6; i += 1) {
    const px = gx + 12 + i * 12;
    ctx.fillStyle = KYMOS_PALETTE.meadowSunlit;
    ctx.beginPath();
    ctx.ellipse(px + sway * 0.5, gy + 6, 3.5, 2.2, -0.4, 0, Math.PI * 2);
    ctx.ellipse(px + 3 + sway * 0.5, gy + 6, 3.2, 2.0, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = KYMOS_PALETTE.meadowLight;
    ctx.beginPath();
    ctx.ellipse(px + 2 - sway * 0.4, gy + 14, 3.8, 2.4, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (i % 2 === 1) {
      ctx.fillStyle = KYMOS_PALETTE.honeyGold;
      ctx.beginPath();
      ctx.arc(px + 3, gy + 15, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#6B4837';
  for (let i = 0; i < 6; i += 1) {
    fillRoundRect(ctx, gx + 4 + i * 15, gy - 11, 3.5, 13, 1.5);
  }
  ctx.fillStyle = '#845B46';
  fillRoundRect(ctx, gx + 3, gy - 8, 80, 2.6, 1);
  fillRoundRect(ctx, gx + 3, gy - 4, 80, 2.2, 1);
}
