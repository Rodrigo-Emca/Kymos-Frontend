import type { CharacterId } from './types';

/**
 * Dibuja cualquiera de los 4 personajes animales centrado en (0, 0) mirando hacia +X.
 * Reutilizable tanto en el Renderer principal como en las tarjetas de selección.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  characterId: CharacterId,
  radius: number,
  walkCycle = 0
): void {
  const sway = Math.sin(walkCycle);

  switch (characterId) {
    case 'penguin':
      drawPenguin(ctx, radius, sway);
      break;
    case 'fox':
      drawFox(ctx, radius, sway);
      break;
    case 'frog':
      drawFrog(ctx, radius, sway);
      break;
    case 'panda':
      drawPanda(ctx, radius, sway);
      break;
  }
}

function drawPenguin(ctx: CanvasRenderingContext2D, r: number, sway: number): void {
  // Patitas naranjas detrás (alternan suavemente al caminar)
  ctx.fillStyle = '#f97316';
  for (const side of [-1, 1] as const) {
    const stride = side * sway * r * 0.1;
    ctx.beginPath();
    ctx.ellipse(-r * 0.72 + stride, side * r * 0.38, r * 0.28, r * 0.16, side * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aletas laterales con leve aleteo
  ctx.fillStyle = '#0f172a';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(-r * 0.05, side * r * 0.82);
    ctx.rotate(side * (0.28 + sway * 0.14));
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.44, r * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Pico naranja apuntando hacia adelante (+X)
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(r * 0.72, -r * 0.24);
  ctx.quadraticCurveTo(r * 1.26, 0, r * 0.72, r * 0.24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.moveTo(r * 0.76, -r * 0.12);
  ctx.quadraticCurveTo(r * 1.12, 0, r * 0.76, r * 0.08);
  ctx.closePath();
  ctx.fill();

  // Cuerpo principal azul marino oscuro
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.stroke();

  // Pecho / rostro blanco frontal
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.ellipse(r * 0.16, 0, r * 0.64, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ojos brillantes y mejillas rosadas
  drawCuteEyes(ctx, r * 0.42, r * 0.3, r * 0.14);
  drawCheeks(ctx, r * 0.26, r * 0.46, r * 0.11);
}

function drawFox(ctx: CanvasRenderingContext2D, r: number, sway: number): void {
  // Cola esponjosa que se balancea suavemente atrás (-X)
  ctx.save();
  ctx.translate(-r * 0.68, 0);
  ctx.rotate(sway * 0.22);

  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(-r * 0.42, 0, r * 0.56, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  // Punta crema de la cola
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.ellipse(-r * 0.72, 0, r * 0.26, r * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cuerpo naranja vibrante
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.ellipse(-r * 0.02, 0, r * 0.88, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fdba74';
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.stroke();

  // Hocico crema puntiagudo hacia +X
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.moveTo(r * 0.28, -r * 0.56);
  ctx.quadraticCurveTo(r * 1.24, 0, r * 0.28, r * 0.56);
  ctx.quadraticCurveTo(r * 0.52, 0, r * 0.28, -r * 0.56);
  ctx.closePath();
  ctx.fill();

  // Nariz oscura al frente
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(r * 1.02, 0, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  // Orejas triangulares con puntas oscuras
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(-r * 0.12, side * r * 0.62);
    ctx.rotate(side * (0.45 + sway * 0.05));

    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(r * 0.34, 0);
    ctx.lineTo(-r * 0.26, side * r * 0.42);
    ctx.lineTo(-r * 0.24, -side * r * 0.16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#431407';
    ctx.beginPath();
    ctx.moveTo(r * 0.06, side * r * 0.08);
    ctx.lineTo(-r * 0.22, side * r * 0.34);
    ctx.lineTo(-r * 0.16, -side * r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Ojos expresivos
  drawCuteEyes(ctx, r * 0.34, r * 0.31, r * 0.13);
}

function drawFrog(ctx: CanvasRenderingContext2D, r: number, sway: number): void {
  // Patas traseras palmeadas
  ctx.fillStyle = '#15803d';
  for (const side of [-1, 1] as const) {
    const kick = side * sway * r * 0.1;
    ctx.beginPath();
    ctx.ellipse(-r * 0.58 + kick, side * r * 0.64, r * 0.34, r * 0.2, side * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  // Manitas delanteras
  ctx.fillStyle = '#16a34a';
  for (const side of [-1, 1] as const) {
    const reach = -side * sway * r * 0.08;
    ctx.beginPath();
    ctx.ellipse(r * 0.32 + reach, side * r * 0.78, r * 0.24, r * 0.15, side * -0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cuerpo verde esmeralda
  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.9, r * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#86efac';
  ctx.lineWidth = Math.max(1.5, r * 0.06);
  ctx.stroke();

  // Mancha dorsal clara
  ctx.fillStyle = 'rgba(134, 239, 172, 0.38)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.2, 0, r * 0.44, r * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ojos saltones característicos de rana
  for (const side of [-1, 1] as const) {
    const ex = r * 0.44;
    const ey = side * r * 0.44;

    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.29, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + r * 0.04, ey, r * 0.21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex + r * 0.1, ey, r * 0.12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + r * 0.13, ey - r * 0.04, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fosas nasales y mejillas rosadas
  ctx.fillStyle = '#14532d';
  ctx.beginPath();
  ctx.arc(r * 0.78, -r * 0.12, r * 0.05, 0, Math.PI * 2);
  ctx.arc(r * 0.78, r * 0.12, r * 0.05, 0, Math.PI * 2);
  ctx.fill();

  drawCheeks(ctx, r * 0.26, r * 0.62, r * 0.11);
}

function drawPanda(ctx: CanvasRenderingContext2D, r: number, sway: number): void {
  // Colita pequeña atrás
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(-r * 0.9, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  // Brazos negros laterales con leve balanceo
  ctx.fillStyle = '#0f172a';
  for (const side of [-1, 1] as const) {
    const swing = side * sway * r * 0.1;
    ctx.beginPath();
    ctx.ellipse(r * 0.06 + swing, side * r * 0.82, r * 0.34, r * 0.2, side * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cuerpo redondo blanco
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = Math.max(1.5, r * 0.065);
  ctx.stroke();

  // Orejas redondas negras
  ctx.fillStyle = '#0f172a';
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(-r * 0.24, side * r * 0.74, r * 0.26, 0, Math.PI * 2);
    ctx.fill();
  }

  // Parches negros alrededor de los ojos
  ctx.fillStyle = '#0f172a';
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(r * 0.34, side * r * 0.34);
    ctx.rotate(side * -0.35);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.23, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ojos brillantes sobre los parches
  for (const side of [-1, 1] as const) {
    const ex = r * 0.39;
    const ey = side * r * 0.33;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex, ey, r * 0.085, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(ex + r * 0.02, ey, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }

  // Nariz negra frontal
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(r * 0.78, 0, r * 0.13, r * 0.17, 0, 0, Math.PI * 2);
  ctx.fill();

  drawCheeks(ctx, r * 0.24, r * 0.56, r * 0.1);
}

function drawCuteEyes(ctx: CanvasRenderingContext2D, x: number, yOffset: number, radius: number): void {
  for (const side of [-1, 1] as const) {
    const y = side * yOffset;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + radius * 0.32, y - radius * 0.28, radius * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCheeks(ctx: CanvasRenderingContext2D, x: number, yOffset: number, radius: number): void {
  ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(x, side * yOffset, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
