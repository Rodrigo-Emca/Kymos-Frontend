import { KYMOS_PALETTE } from '../../config/theme';
import { fillRoundRect } from './constants';

function drawGlowingWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  flicker: number
): void {
  const glow = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 3, wx + ww / 2, wy + wh / 2, 26);
  glow.addColorStop(0, `rgba(255, 218, 138, ${(0.45 * flicker).toFixed(2)})`);
  glow.addColorStop(1, 'rgba(255, 218, 138, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(wx + ww / 2, wy + wh / 2, 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4B3126';
  fillRoundRect(ctx, wx - 2, wy - 2, ww + 4, wh + 4, 3);

  const glass = ctx.createLinearGradient(wx, wy, wx, wy + wh);
  glass.addColorStop(0, '#FFF1C6');
  glass.addColorStop(0.55, '#FFD37D');
  glass.addColorStop(1, '#E69D4F');
  ctx.fillStyle = glass;
  fillRoundRect(ctx, wx, wy, ww, wh, 2);

  ctx.fillStyle = '#5C3D2E';
  ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
  ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
}

export function drawCottage(ctx: CanvasRenderingContext2D, elapsed: number): void {
  const x = 696;
  const y = 314;
  const flicker = 0.88 + 0.12 * Math.sin(elapsed * 3.1);

  ctx.fillStyle = 'rgba(34, 46, 36, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x + 74, y + 98, 86, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  const yardGlow = ctx.createRadialGradient(x + 62, y + 74, 8, x + 62, y + 74, 78);
  yardGlow.addColorStop(0, `rgba(255, 214, 134, ${(0.28 * flicker).toFixed(2)})`);
  yardGlow.addColorStop(1, 'rgba(255, 214, 134, 0)');
  ctx.fillStyle = yardGlow;
  ctx.beginPath();
  ctx.arc(x + 62, y + 74, 78, 0, Math.PI * 2);
  ctx.fill();

  // Chimenea de piedra
  ctx.fillStyle = '#5D5B5A';
  fillRoundRect(ctx, x + 88, y - 30, 18, 46, 2);
  ctx.fillStyle = '#7D7B76';
  fillRoundRect(ctx, x + 89, y - 30, 11, 44, 2);
  ctx.fillStyle = '#928F88';
  ctx.fillRect(x + 91, y - 24, 5, 4);
  ctx.fillRect(x + 96, y - 16, 6, 4);
  ctx.fillRect(x + 90, y - 8, 6, 4);
  ctx.fillStyle = '#4B4849';
  fillRoundRect(ctx, x + 85, y - 34, 24, 5, 2);

  // Cimiento y muros en perspectiva 3/4
  ctx.fillStyle = '#6B6B68';
  fillRoundRect(ctx, x + 10, y + 78, 86, 17, 2);
  ctx.fillStyle = '#545556';
  fillRoundRect(ctx, x + 94, y + 76, 42, 17, 2);

  const frontWall = ctx.createLinearGradient(x + 12, y + 26, x + 12, y + 80);
  frontWall.addColorStop(0, '#D9C3A4');
  frontWall.addColorStop(0.22, '#EFE0C6');
  frontWall.addColorStop(1, '#DEC9AA');
  ctx.fillStyle = frontWall;
  ctx.fillRect(x + 12, y + 26, 84, 54);

  ctx.fillStyle = '#E5D1B4';
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 28);
  ctx.lineTo(x + 54, y - 12);
  ctx.lineTo(x + 96, y + 28);
  ctx.closePath();
  ctx.fill();

  const sideWall = ctx.createLinearGradient(x + 96, y + 24, x + 136, y + 82);
  sideWall.addColorStop(0, '#B89E84');
  sideWall.addColorStop(1, '#9E8570');
  ctx.fillStyle = sideWall;
  ctx.beginPath();
  ctx.moveTo(x + 96, y + 26);
  ctx.lineTo(x + 134, y + 22);
  ctx.lineTo(x + 134, y + 78);
  ctx.lineTo(x + 96, y + 80);
  ctx.closePath();
  ctx.fill();

  // Entramado de madera y sombra de alero
  ctx.fillStyle = '#5B3D2F';
  ctx.fillRect(x + 12, y + 26, 4, 54);
  ctx.fillRect(x + 52, y + 26, 4, 54);
  ctx.fillRect(x + 93, y + 26, 5, 55);
  ctx.fillRect(x + 131, y + 22, 4, 57);
  ctx.fillRect(x + 12, y + 26, 84, 4);
  ctx.fillRect(x + 12, y + 76, 86, 4);

  ctx.strokeStyle = '#5B3D2F';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 27);
  ctx.lineTo(x + 54, y + 2);
  ctx.lineTo(x + 78, y + 27);
  ctx.stroke();

  ctx.fillStyle = 'rgba(54, 34, 34, 0.28)';
  ctx.fillRect(x + 12, y + 28, 84, 8);
  ctx.beginPath();
  ctx.moveTo(x + 96, y + 26);
  ctx.lineTo(x + 134, y + 22);
  ctx.lineTo(x + 134, y + 32);
  ctx.lineTo(x + 96, y + 36);
  ctx.closePath();
  ctx.fill();

  // Techo curvo de tejas terracota
  const roofRightGrad = ctx.createLinearGradient(x + 54, y - 22, x + 144, y + 32);
  roofRightGrad.addColorStop(0, '#9E4D3E');
  roofRightGrad.addColorStop(1, '#793A34');
  ctx.fillStyle = roofRightGrad;
  ctx.beginPath();
  ctx.moveTo(x + 54, y - 22);
  ctx.lineTo(x + 108, y - 24);
  ctx.quadraticCurveTo(x + 128, y + 2, x + 145, y + 26);
  ctx.lineTo(x + 104, y + 32);
  ctx.quadraticCurveTo(x + 82, y + 4, x + 54, y - 22);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(72, 30, 28, 0.36)';
  ctx.lineWidth = 1.6;
  for (let row = 1; row <= 4; row += 1) {
    const t = row / 5;
    ctx.beginPath();
    ctx.moveTo(x + 54 + t * 48, y - 22 + t * 52);
    ctx.lineTo(x + 108 + t * 36, y - 24 + t * 48);
    ctx.stroke();
  }

  ctx.strokeStyle = '#4B2E26';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 2, y + 34);
  ctx.quadraticCurveTo(x + 26, y + 8, x + 54, y - 20);
  ctx.quadraticCurveTo(x + 82, y + 8, x + 105, y + 32);
  ctx.stroke();

  ctx.strokeStyle = '#CC7358';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 31);
  ctx.quadraticCurveTo(x + 26, y + 6, x + 54, y - 22);
  ctx.quadraticCurveTo(x + 82, y + 6, x + 104, y + 29);
  ctx.stroke();

  ctx.strokeStyle = '#DF8F6C';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 54, y - 22);
  ctx.lineTo(x + 108, y - 24);
  ctx.stroke();

  // Ventana redonda de buhardilla
  ctx.fillStyle = '#4F3428';
  ctx.beginPath();
  ctx.arc(x + 54, y + 11, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = KYMOS_PALETTE.lanternWarm;
  ctx.beginPath();
  ctx.arc(x + 54, y + 11, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5B3D2F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 48.5, y + 11);
  ctx.lineTo(x + 59.5, y + 11);
  ctx.moveTo(x + 54, y + 5.5);
  ctx.lineTo(x + 54, y + 16.5);
  ctx.stroke();

  // Puerta arqueada y porche
  ctx.fillStyle = '#8B877E';
  fillRoundRect(ctx, x + 22, y + 91, 24, 5, 2);

  ctx.fillStyle = '#4E3326';
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 91);
  ctx.lineTo(x + 24, y + 61);
  ctx.arc(x + 34, y + 61, 10, Math.PI, 0, false);
  ctx.lineTo(x + 44, y + 91);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#7C523C';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 90);
  ctx.lineTo(x + 26, y + 61);
  ctx.arc(x + 34, y + 61, 8, Math.PI, 0, false);
  ctx.lineTo(x + 42, y + 90);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = KYMOS_PALETTE.lanternWarm;
  ctx.beginPath();
  ctx.arc(x + 34, y + 62, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = KYMOS_PALETTE.honeyGold;
  ctx.beginPath();
  ctx.arc(x + 39.5, y + 76, 1.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8F493C';
  ctx.beginPath();
  ctx.moveTo(x + 17, y + 55);
  ctx.lineTo(x + 22, y + 46);
  ctx.lineTo(x + 48, y + 46);
  ctx.lineTo(x + 52, y + 55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4E3326';
  ctx.fillRect(x + 19, y + 55, 2.5, 36);
  ctx.fillRect(x + 47, y + 55, 2.5, 36);

  // Ventana frontal + macetero + ventana lateral
  drawGlowingWindow(ctx, x + 62, y + 46, 22, 20, flicker);

  ctx.fillStyle = '#6B4634';
  fillRoundRect(ctx, x + 60, y + 66, 26, 6, 2);
  ctx.fillStyle = '#6E915F';
  ctx.beginPath();
  ctx.arc(x + 65, y + 65, 3.2, 0, Math.PI * 2);
  ctx.arc(x + 73, y + 64, 3.6, 0, Math.PI * 2);
  ctx.arc(x + 81, y + 65, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = KYMOS_PALETTE.honeyGold;
  ctx.fillRect(x + 64, y + 63, 2, 2);
  ctx.fillStyle = '#E58A74';
  ctx.fillRect(x + 72, y + 62, 2.5, 2.5);
  ctx.fillStyle = KYMOS_PALETTE.parchment;
  ctx.fillRect(x + 80, y + 63, 2, 2);

  drawGlowingWindow(ctx, x + 108, y + 45, 16, 17, flicker * 0.92);
}

export function drawLanternPost(ctx: CanvasRenderingContext2D, elapsed: number): void {
  const lx = 684;
  const ly = 424;
  const flicker = 0.86 + 0.14 * Math.sin(elapsed * 3.6 + 1.2);
  const swing = Math.sin(elapsed * 1.6) * 1.2;

  const pool = ctx.createRadialGradient(lx + 10, ly - 16, 4, lx + 10, ly - 16, 44);
  pool.addColorStop(0, `rgba(255, 222, 146, ${(0.42 * flicker).toFixed(2)})`);
  pool.addColorStop(1, 'rgba(255, 222, 146, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.arc(lx + 10, ly - 16, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4B3227';
  fillRoundRect(ctx, lx, ly - 32, 3.5, 34, 1.5);
  fillRoundRect(ctx, lx, ly - 32, 12, 3, 1.5);

  const fx = lx + 10 + swing;
  const fy = ly - 25;
  ctx.strokeStyle = '#4B3227';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(lx + 10, ly - 29);
  ctx.lineTo(fx, fy);
  ctx.stroke();

  ctx.fillStyle = '#4B3227';
  fillRoundRect(ctx, fx - 3.5, fy, 7, 9, 2);
  ctx.fillStyle = KYMOS_PALETTE.lanternWarm;
  fillRoundRect(ctx, fx - 2.2, fy + 1.8, 4.4, 5.4, 1);
}
