import { fillRoundRect, SCENE_HEIGHT, SCENE_WIDTH } from './constants';

export interface TreeDef {
  x: number;
  y: number;
  scale: number;
  kind: 'oak' | 'cypress' | 'birch';
  layer: 'mid' | 'near';
}

export const MID_TREES: readonly TreeDef[] = [
  { x: 54, y: 368, scale: 0.92, kind: 'oak', layer: 'mid' },
  { x: 118, y: 374, scale: 0.78, kind: 'cypress', layer: 'mid' },
  { x: 256, y: 360, scale: 0.72, kind: 'oak', layer: 'mid' },
  { x: 312, y: 366, scale: 0.66, kind: 'cypress', layer: 'mid' },
  { x: 598, y: 356, scale: 0.68, kind: 'cypress', layer: 'mid' },
  { x: 646, y: 364, scale: 0.82, kind: 'birch', layer: 'mid' },
  { x: 890, y: 374, scale: 0.96, kind: 'oak', layer: 'mid' },
  { x: 936, y: 386, scale: 0.85, kind: 'cypress', layer: 'mid' },
];

export const NEAR_TREES: readonly TreeDef[] = [
  { x: 38, y: 422, scale: 1.28, kind: 'oak', layer: 'near' },
  { x: 916, y: 430, scale: 1.18, kind: 'oak', layer: 'near' },
];

export function drawMountainsAndMist(ctx: CanvasRenderingContext2D): void {
  const farGrad = ctx.createLinearGradient(0, 240, 0, 360);
  farGrad.addColorStop(0, '#594769');
  farGrad.addColorStop(1, '#7A5B73');
  ctx.fillStyle = farGrad;
  ctx.beginPath();
  ctx.moveTo(0, 370);
  ctx.lineTo(0, 294);
  ctx.quadraticCurveTo(80, 250, 175, 286);
  ctx.quadraticCurveTo(270, 234, 385, 288);
  ctx.quadraticCurveTo(500, 314, 620, 266);
  ctx.quadraticCurveTo(735, 224, 848, 274);
  ctx.quadraticCurveTo(908, 254, SCENE_WIDTH, 278);
  ctx.lineTo(SCENE_WIDTH, 370);
  ctx.closePath();
  ctx.fill();

  const mist1 = ctx.createLinearGradient(0, 285, 0, 365);
  mist1.addColorStop(0, 'rgba(252, 224, 172, 0)');
  mist1.addColorStop(0.65, 'rgba(247, 198, 146, 0.28)');
  mist1.addColorStop(1, 'rgba(247, 198, 146, 0.42)');
  ctx.fillStyle = mist1;
  ctx.fillRect(0, 285, SCENE_WIDTH, 80);

  const midGrad = ctx.createLinearGradient(0, 300, 0, 410);
  midGrad.addColorStop(0, '#4E5B63');
  midGrad.addColorStop(1, '#44594E');
  ctx.fillStyle = midGrad;
  ctx.beginPath();
  ctx.moveTo(0, 415);
  ctx.lineTo(0, 336);
  ctx.bezierCurveTo(150, 292, 290, 354, 455, 344);
  ctx.bezierCurveTo(610, 334, 760, 288, SCENE_WIDTH, 326);
  ctx.lineTo(SCENE_WIDTH, 415);
  ctx.closePath();
  ctx.fill();

  const mist2 = ctx.createLinearGradient(0, 332, 0, 395);
  mist2.addColorStop(0, 'rgba(250, 212, 158, 0)');
  mist2.addColorStop(1, 'rgba(250, 212, 158, 0.18)');
  ctx.fillStyle = mist2;
  ctx.fillRect(0, 332, SCENE_WIDTH, 63);
}

export function drawValleyHills(ctx: CanvasRenderingContext2D): void {
  const backHill = ctx.createLinearGradient(0, 342, 0, 460);
  backHill.addColorStop(0, '#46614A');
  backHill.addColorStop(1, '#364E3D');
  ctx.fillStyle = backHill;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_HEIGHT);
  ctx.lineTo(0, 368);
  ctx.bezierCurveTo(175, 332, 330, 382, 480, 378);
  ctx.bezierCurveTo(645, 374, 780, 334, SCENE_WIDTH, 360);
  ctx.lineTo(SCENE_WIDTH, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  const meadowGrad = ctx.createLinearGradient(0, 376, 0, SCENE_HEIGHT);
  meadowGrad.addColorStop(0, '#789A62');
  meadowGrad.addColorStop(0.45, '#5B7D54');
  meadowGrad.addColorStop(1, '#3B5440');
  ctx.fillStyle = meadowGrad;
  ctx.beginPath();
  ctx.moveTo(0, SCENE_HEIGHT);
  ctx.lineTo(0, 404);
  ctx.bezierCurveTo(180, 372, 340, 404, 510, 396);
  ctx.bezierCurveTo(680, 388, 805, 368, SCENE_WIDTH, 394);
  ctx.lineTo(SCENE_WIDTH, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  const hillLight = ctx.createRadialGradient(730, 395, 16, 730, 395, 190);
  hillLight.addColorStop(0, 'rgba(210, 212, 130, 0.28)');
  hillLight.addColorStop(1, 'rgba(210, 212, 130, 0)');
  ctx.fillStyle = hillLight;
  ctx.fillRect(520, 340, 440, 180);
}

export function drawStreamAndPath(ctx: CanvasRenderingContext2D, elapsed: number): void {
  const waterGrad = ctx.createLinearGradient(250, 390, 120, SCENE_HEIGHT);
  waterGrad.addColorStop(0, '#E8B584');
  waterGrad.addColorStop(0.5, '#9F7A7D');
  waterGrad.addColorStop(1, '#58536B');
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.moveTo(265, 394);
  ctx.bezierCurveTo(255, 424, 185, 444, 128, SCENE_HEIGHT);
  ctx.lineTo(222, SCENE_HEIGHT);
  ctx.bezierCurveTo(248, 456, 294, 430, 294, 395);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 236, 196, 0.45)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i += 1) {
    const y = 414 + i * 20;
    const x = 250 - i * 16 + Math.sin(elapsed * 1.5 + i) * 4;
    const len = 14 + (i % 3) * 7;
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.lineTo(x + len / 2, y);
    ctx.stroke();
  }

  const pathGrad = ctx.createLinearGradient(390, SCENE_HEIGHT, 725, 405);
  pathGrad.addColorStop(0, '#9B7556');
  pathGrad.addColorStop(0.6, '#BA916B');
  pathGrad.addColorStop(1, '#C9A27B');
  ctx.fillStyle = pathGrad;
  ctx.beginPath();
  ctx.moveTo(410, SCENE_HEIGHT);
  ctx.bezierCurveTo(475, 480, 560, 456, 652, 432);
  ctx.quadraticCurveTo(696, 420, 728, 406);
  ctx.lineTo(754, 412);
  ctx.quadraticCurveTo(718, 432, 668, 448);
  ctx.bezierCurveTo(584, 476, 526, 496, 494, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  const stones: Array<[number, number, number, number]> = [
    [708, 422, 8, 3.5],
    [682, 434, 9, 4],
    [646, 444, 10, 4],
    [608, 456, 8, 3.5],
    [568, 470, 11, 4.5],
    [530, 486, 10, 4],
    [486, 506, 12, 4.5],
  ];
  for (const [sx, sy, rx, ry] of stones) {
    ctx.fillStyle = 'rgba(122, 92, 68, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 1.5, rx, ry, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 206, 174, 0.52)';
    ctx.beginPath();
    ctx.ellipse(sx, sy, rx * 0.9, ry * 0.85, -0.15, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawTrees(
  ctx: CanvasRenderingContext2D,
  trees: readonly TreeDef[],
  elapsed: number
): void {
  for (const tree of trees) {
    const sway = Math.sin(elapsed * 1.15 + tree.x * 0.03) * 2.2 * tree.scale;
    ctx.save();
    ctx.translate(tree.x, tree.y);

    ctx.fillStyle = 'rgba(32, 46, 36, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24 * tree.scale, 6 * tree.scale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (tree.kind === 'cypress') {
      ctx.fillStyle = '#4F362B';
      fillRoundRect(ctx, -3 * tree.scale, -18 * tree.scale, 6 * tree.scale, 20 * tree.scale, 2);

      const layers = [
        { y: -26, rx: 18, ry: 12 },
        { y: -40, rx: 14, ry: 11 },
        { y: -54, rx: 10, ry: 10 },
        { y: -66, rx: 6, ry: 8 },
      ];
      for (const l of layers) {
        ctx.fillStyle = tree.layer === 'mid' ? '#395244' : '#32493D';
        ctx.beginPath();
        ctx.ellipse(sway * 0.5, l.y * tree.scale, l.rx * tree.scale, l.ry * tree.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(154, 184, 122, 0.42)';
        ctx.beginPath();
        ctx.ellipse(
          sway * 0.5 - l.rx * 0.25 * tree.scale,
          (l.y - 2) * tree.scale,
          l.rx * 0.52 * tree.scale,
          l.ry * 0.55 * tree.scale,
          -0.2,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    } else {
      ctx.fillStyle = tree.kind === 'birch' ? '#C7B8A5' : '#563A2E';
      ctx.beginPath();
      ctx.moveTo(-5.5 * tree.scale, 2);
      ctx.quadraticCurveTo(-3 * tree.scale, -18 * tree.scale, -2.5 * tree.scale, -34 * tree.scale);
      ctx.lineTo(3.5 * tree.scale, -34 * tree.scale);
      ctx.quadraticCurveTo(4 * tree.scale, -18 * tree.scale, 6.5 * tree.scale, 2);
      ctx.closePath();
      ctx.fill();

      const shadowColor = tree.layer === 'near' ? '#2F4638' : '#3C5846';
      const midColor = tree.kind === 'birch' ? '#799963' : '#527350';
      const sunColor = tree.kind === 'birch' ? '#C6C57E' : '#96B373';

      const blobs = [
        { dx: -16, dy: -40, r: 16 },
        { dx: 16, dy: -38, r: 15 },
        { dx: 0, dy: -52, r: 20 },
        { dx: -9, dy: -54, r: 14 },
        { dx: 11, dy: -50, r: 14 },
      ];

      ctx.fillStyle = shadowColor;
      for (const b of blobs) {
        ctx.beginPath();
        ctx.arc((b.dx + 2) * tree.scale + sway, (b.dy + 4) * tree.scale, b.r * tree.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = midColor;
      for (const b of blobs) {
        ctx.beginPath();
        ctx.arc(b.dx * tree.scale + sway, b.dy * tree.scale, b.r * 0.94 * tree.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = sunColor;
      for (const b of blobs.slice(0, 4)) {
        ctx.beginPath();
        ctx.arc(
          (b.dx - 3.5) * tree.scale + sway,
          (b.dy - 4) * tree.scale,
          b.r * 0.56 * tree.scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    ctx.restore();
  }
}
