import { KYMOS_PALETTE } from './theme';

export interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
}

interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
  puffs: ReadonlyArray<{ dx: number; dy: number; rx: number; ry: number }>;
}

interface SmokePuff {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  drift: number;
  wobblePhase: number;
}

interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

interface Bird {
  x: number;
  y: number;
  speed: number;
  wingPhase: number;
  scale: number;
}

interface TreeDef {
  x: number;
  y: number;
  scale: number;
  kind: 'oak' | 'cypress' | 'birch';
  layer: 'mid' | 'near';
}

interface GrassBlade {
  x: number;
  baseY: number;
  height: number;
  lean: number;
  phase: number;
  color: string;
  flowerColor?: string;
}

// Resolución interna soft-pixel fina (16:9 a 960x540): acabado artesanal cálido sin bloques toscos
export const SCENE_WIDTH = 960;
export const SCENE_HEIGHT = 540;

export function createFireflies(count: number, seed = 42): Firefly[] {
  let state = seed >>> 0;
  const nextRand = (): number => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  const flies: Firefly[] = [];
  for (let i = 0; i < count; i += 1) {
    flies.push({
      x: nextRand() * SCENE_WIDTH,
      y: 230 + nextRand() * (SCENE_HEIGHT - 255),
      vx: (nextRand() - 0.5) * 14,
      vy: (nextRand() - 0.5) * 7,
      phase: nextRand() * Math.PI * 2,
      radius: nextRand() > 0.6 ? 2.4 : 1.6,
    });
  }
  return flies;
}

function createClouds(): Cloud[] {
  return [
    {
      x: 70,
      y: 86,
      scale: 1.0,
      speed: 5.4,
      alpha: 0.72,
      puffs: [
        { dx: 0, dy: 6, rx: 38, ry: 12 },
        { dx: 28, dy: 0, rx: 34, ry: 15 },
        { dx: 64, dy: 4, rx: 42, ry: 13 },
        { dx: 98, dy: 8, rx: 28, ry: 10 },
      ],
    },
    {
      x: 340,
      y: 58,
      scale: 1.15,
      speed: 3.8,
      alpha: 0.62,
      puffs: [
        { dx: 0, dy: 8, rx: 46, ry: 12 },
        { dx: 36, dy: -2, rx: 40, ry: 16 },
        { dx: 78, dy: 2, rx: 48, ry: 14 },
        { dx: 118, dy: 7, rx: 32, ry: 10 },
      ],
    },
    {
      x: 680,
      y: 104,
      scale: 0.92,
      speed: 4.6,
      alpha: 0.68,
      puffs: [
        { dx: 0, dy: 6, rx: 36, ry: 11 },
        { dx: 30, dy: -1, rx: 32, ry: 14 },
        { dx: 62, dy: 5, rx: 38, ry: 11 },
      ],
    },
    {
      x: 840,
      y: 52,
      scale: 0.8,
      speed: 3.1,
      alpha: 0.5,
      puffs: [
        { dx: 0, dy: 4, rx: 32, ry: 10 },
        { dx: 28, dy: -2, rx: 28, ry: 12 },
        { dx: 54, dy: 4, rx: 26, ry: 9 },
      ],
    },
  ];
}

function createStars(): Star[] {
  const raw: Array<[number, number, number]> = [
    [58, 32, 1.5],
    [128, 56, 1.1],
    [206, 26, 1.3],
    [292, 46, 1.7],
    [388, 24, 1.1],
    [474, 42, 1.4],
    [562, 28, 1.6],
    [648, 50, 1.1],
    [736, 30, 1.5],
    [822, 46, 1.3],
    [898, 28, 1.6],
    [168, 86, 1.0],
    [522, 74, 1.1],
    [784, 82, 1.0],
  ];
  return raw.map(([x, y, size], i) => ({ x, y, size, phase: i * 0.85 }));
}

function createBirds(): Bird[] {
  return [
    { x: 210, y: 158, speed: 15, wingPhase: 0.2, scale: 1.0 },
    { x: 228, y: 165, speed: 15, wingPhase: 1.4, scale: 0.82 },
    { x: 242, y: 155, speed: 15, wingPhase: 2.3, scale: 0.72 },
  ];
}

function createGrassBlades(): GrassBlade[] {
  const blades: GrassBlade[] = [];
  const palette = ['#3A513E', '#486649', '#5B7E55', '#6E915F'];
  const flowers = [KYMOS_PALETTE.honeyGold, KYMOS_PALETTE.parchment, '#E59A84'];

  let state = 90210;
  const rand = (): number => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0xffffffff;
  };

  for (let x = 4; x < SCENE_WIDTH; x += 7) {
    const height = 10 + Math.round(rand() * 14);
    const hasFlower = rand() > 0.89;
    blades.push({
      x: x + (rand() - 0.5) * 4,
      baseY: SCENE_HEIGHT - 12 + (rand() - 0.5) * 10,
      height,
      lean: (rand() - 0.5) * 5,
      phase: rand() * Math.PI * 2,
      color: palette[Math.floor(rand() * palette.length)],
      flowerColor: hasFlower ? flowers[Math.floor(rand() * flowers.length)] : undefined,
    });
  }
  return blades;
}

const MID_TREES: readonly TreeDef[] = [
  { x: 54, y: 368, scale: 0.92, kind: 'oak', layer: 'mid' },
  { x: 118, y: 374, scale: 0.78, kind: 'cypress', layer: 'mid' },
  { x: 256, y: 360, scale: 0.72, kind: 'oak', layer: 'mid' },
  { x: 312, y: 366, scale: 0.66, kind: 'cypress', layer: 'mid' },
  { x: 598, y: 356, scale: 0.68, kind: 'cypress', layer: 'mid' },
  { x: 646, y: 364, scale: 0.82, kind: 'birch', layer: 'mid' },
  { x: 890, y: 374, scale: 0.96, kind: 'oak', layer: 'mid' },
  { x: 936, y: 386, scale: 0.85, kind: 'cypress', layer: 'mid' },
];

const NEAR_TREES: readonly TreeDef[] = [
  { x: 38, y: 422, scale: 1.28, kind: 'oak', layer: 'near' },
  { x: 916, y: 430, scale: 1.18, kind: 'oak', layer: 'near' },
];

/**
 * Escena viva artesanal (soft-pixel / pictórica cálida) para la pantalla de inicio de Kymos:
 * atardecer en el valle con bruma dorada, cabaña detallada en perspectiva 3/4 con porche y tejas,
 * huerta iluminada, arroyo con reflejos, arco de piedra antiguo, humo suave, aves lejanas y luciérnagas.
 */
export class KymosTitleScene {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly fireflies: Firefly[];
  private readonly clouds: Cloud[];
  private readonly stars: Star[];
  private readonly birds: Bird[];
  private readonly grassBlades: GrassBlade[];
  private readonly smoke: SmokePuff[] = [];

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsed = 0;
  private smokeTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.canvas.width = SCENE_WIDTH;
    this.canvas.height = SCENE_HEIGHT;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No se pudo inicializar el contexto 2D para la escena inicial de Kymos.');
    }
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = true;

    this.fireflies = createFireflies(34, 2026);
    this.clouds = createClouds();
    this.stars = createStars();
    this.birds = createBirds();
    this.grassBlades = createGrassBlades();

    // Precarga un par de volutas suaves de humo para que la chimenea ya tenga vida al abrir
    for (let i = 0; i < 4; i += 1) {
      this.smoke.push({
        x: 794 + i * 9,
        y: 288 - i * 16,
        age: i * 1.1,
        maxAge: 6.2,
        drift: 8,
        wobblePhase: i * 1.3,
      });
    }
  }

  public start(): void {
    if (this.rafId !== null) return;
    this.lastTimestamp = performance.now();
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private readonly loop = (timestamp: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;
    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number): void {
    this.elapsed += dt;

    for (const cloud of this.clouds) {
      cloud.x += cloud.speed * dt;
      if (cloud.x > SCENE_WIDTH + 160) {
        cloud.x = -190;
      }
    }

    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      bird.wingPhase += dt * 4.2;
      if (bird.x > SCENE_WIDTH + 60) {
        bird.x = -60;
      }
    }

    for (const fly of this.fireflies) {
      fly.x += (fly.vx + Math.sin(this.elapsed * 0.85 + fly.phase) * 8) * dt;
      fly.y += (fly.vy + Math.cos(this.elapsed * 1.05 + fly.phase) * 5) * dt;
      if (fly.x < -12) fly.x = SCENE_WIDTH + 12;
      if (fly.x > SCENE_WIDTH + 12) fly.x = -12;
      if (fly.y < 230) fly.y = 230;
      if (fly.y > SCENE_HEIGHT - 16) fly.y = SCENE_HEIGHT - 16;
    }

    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.65) {
      this.smokeTimer = 0;
      this.smoke.push({
        x: 794,
        y: 286,
        age: 0,
        maxAge: 6.4,
        drift: 7.5 + Math.sin(this.elapsed * 1.3) * 2.5,
        wobblePhase: this.elapsed * 2,
      });
    }

    for (let i = this.smoke.length - 1; i >= 0; i -= 1) {
      const puff = this.smoke[i];
      puff.age += dt;
      puff.y -= 14.5 * dt;
      puff.x += (puff.drift + Math.sin(this.elapsed * 1.4 + puff.wobblePhase) * 4) * dt;
      if (puff.age >= puff.maxAge) {
        this.smoke.splice(i, 1);
      }
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

    this.drawSky(ctx);
    this.drawStarsAndSun(ctx);
    this.drawClouds(ctx);
    this.drawBirds(ctx);
    this.drawMountainsAndMist(ctx);
    this.drawValleyHills(ctx);
    this.drawStreamAndPath(ctx);
    this.drawTrees(ctx, MID_TREES);
    this.drawStoneArch(ctx);
    this.drawGardenPatch(ctx);
    this.drawSmoke(ctx);
    this.drawCottage(ctx);
    this.drawLanternPost(ctx);
    this.drawTrees(ctx, NEAR_TREES);
    this.drawForegroundMeadow(ctx);
    this.drawFireflies(ctx);
    this.drawSubtlePixelGrain(ctx);
  }

  private drawSky(ctx: CanvasRenderingContext2D): void {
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

  private drawStarsAndSun(ctx: CanvasRenderingContext2D): void {
    for (const star of this.stars) {
      const pulse = 0.4 + 0.6 * Math.sin(this.elapsed * 1.3 + star.phase);
      ctx.fillStyle = `rgba(250, 241, 223, ${(pulse * 0.78).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sol cálido bajo el centro-izquierda del horizonte bañando todo el valle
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

  private drawClouds(ctx: CanvasRenderingContext2D): void {
    for (const cloud of this.clouds) {
      ctx.save();
      ctx.translate(cloud.x, cloud.y);
      ctx.scale(cloud.scale, cloud.scale);

      // Base violácea suave de la nube
      ctx.fillStyle = `rgba(128, 84, 106, ${(cloud.alpha * 0.55).toFixed(2)})`;
      for (const p of cloud.puffs) {
        ctx.beginPath();
        ctx.ellipse(p.dx + 4, p.dy + 5, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cuerpo crema-durazno cálido
      ctx.fillStyle = `rgba(247, 208, 172, ${(cloud.alpha * 0.78).toFixed(2)})`;
      for (const p of cloud.puffs) {
        ctx.beginPath();
        ctx.ellipse(p.dx, p.dy, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Borde inferior dorado iluminado por el sol bajo
      ctx.fillStyle = `rgba(255, 232, 186, ${(cloud.alpha * 0.65).toFixed(2)})`;
      for (const p of cloud.puffs) {
        ctx.beginPath();
        ctx.ellipse(p.dx, p.dy + p.ry * 0.42, p.rx * 0.78, p.ry * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private drawBirds(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = 'rgba(65, 45, 68, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';

    for (const bird of this.birds) {
      const flap = Math.sin(bird.wingPhase) * 3.2 * bird.scale;
      const w = 6.5 * bird.scale;
      ctx.beginPath();
      ctx.moveTo(bird.x - w, bird.y + flap);
      ctx.quadraticCurveTo(bird.x - w * 0.45, bird.y - 2.8 * bird.scale, bird.x, bird.y);
      ctx.quadraticCurveTo(bird.x + w * 0.45, bird.y - 2.8 * bird.scale, bird.x + w, bird.y + flap);
      ctx.stroke();
    }
  }

  private drawMountainsAndMist(ctx: CanvasRenderingContext2D): void {
    // Cordillera lejana suave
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

    // Bruma dorada entre montañas
    const mist1 = ctx.createLinearGradient(0, 285, 0, 365);
    mist1.addColorStop(0, 'rgba(252, 224, 172, 0)');
    mist1.addColorStop(0.65, 'rgba(247, 198, 146, 0.28)');
    mist1.addColorStop(1, 'rgba(247, 198, 146, 0.42)');
    ctx.fillStyle = mist1;
    ctx.fillRect(0, 285, SCENE_WIDTH, 80);

    // Colinas medias azul-salvia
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

    // Segunda bruma suave en el valle
    const mist2 = ctx.createLinearGradient(0, 332, 0, 395);
    mist2.addColorStop(0, 'rgba(250, 212, 158, 0)');
    mist2.addColorStop(1, 'rgba(250, 212, 158, 0.18)');
    ctx.fillStyle = mist2;
    ctx.fillRect(0, 332, SCENE_WIDTH, 63);
  }

  private drawValleyHills(ctx: CanvasRenderingContext2D): void {
    // Colina trasera de bosque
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

    // Pradera principal soleada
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

    // Suave brillo dorado solar sobre la loma de la cabaña
    const hillLight = ctx.createRadialGradient(730, 395, 16, 730, 395, 190);
    hillLight.addColorStop(0, 'rgba(210, 212, 130, 0.28)');
    hillLight.addColorStop(1, 'rgba(210, 212, 130, 0)');
    ctx.fillStyle = hillLight;
    ctx.fillRect(520, 340, 440, 180);
  }

  private drawStreamAndPath(ctx: CanvasRenderingContext2D): void {
    // Pequeño arroyo calmo en el lado izquierdo reflejando el cielo del atardecer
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

    // Brillos suaves sobre el agua en movimiento
    ctx.strokeStyle = 'rgba(255, 236, 196, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i += 1) {
      const y = 414 + i * 20;
      const x = 250 - i * 16 + Math.sin(this.elapsed * 1.5 + i) * 4;
      const len = 14 + (i % 3) * 7;
      ctx.beginPath();
      ctx.moveTo(x - len / 2, y);
      ctx.lineTo(x + len / 2, y);
      ctx.stroke();
    }

    // Sendero de tierra cálido serpenteando hasta el porche de la cabaña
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

    // Piedritas del sendero para textura orgánica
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

  private drawStoneArch(ctx: CanvasRenderingContext2D): void {
    // Arco antiguo de piedra musgosa con runa luminosa en el claro izquierdo
    const cx = 178;
    const baseY = 404;
    const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 1.5);

    // Sombra en el pasto
    ctx.fillStyle = 'rgba(32, 46, 36, 0.36)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 2, 34, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Resplandor mágico suave dentro del arco
    const runeGlow = ctx.createRadialGradient(cx, baseY - 26, 2, cx, baseY - 26, 32);
    runeGlow.addColorStop(0, `rgba(255, 224, 150, ${(0.42 * pulse).toFixed(2)})`);
    runeGlow.addColorStop(1, 'rgba(255, 224, 150, 0)');
    ctx.fillStyle = runeGlow;
    ctx.beginPath();
    ctx.arc(cx, baseY - 26, 32, 0, Math.PI * 2);
    ctx.fill();

    // Arco de piedra tallado (semicírculo + pilares)
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#535B57';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(cx - 20, baseY);
    ctx.lineTo(cx - 20, baseY - 26);
    ctx.arc(cx, baseY - 26, 20, Math.PI, 0, false);
    ctx.lineTo(cx + 20, baseY);
    ctx.stroke();

    // Luz cálida en el borde iluminado de las piedras
    ctx.strokeStyle = '#899086';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - 19, baseY - 1);
    ctx.lineTo(cx - 19, baseY - 26);
    ctx.arc(cx, baseY - 26, 19, Math.PI, -0.15, false);
    ctx.stroke();

    // Enredaderas / musgo colgante
    ctx.fillStyle = '#6C8E5B';
    ctx.beginPath();
    ctx.ellipse(cx - 8, baseY - 45, 10, 4, -0.2, 0, Math.PI * 2);
    ctx.ellipse(cx + 9, baseY - 44, 8, 3.5, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Chispa flotante dentro del arco
    const floatY = Math.sin(this.elapsed * 1.9) * 3.5;
    ctx.fillStyle = KYMOS_PALETTE.parchment;
    ctx.beginPath();
    ctx.arc(cx, baseY - 24 + floatY, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawGardenPatch(ctx: CanvasRenderingContext2D): void {
    // Pequeña huerta orgánica junto a la cabaña
    const gx = 598;
    const gy = 402;

    // Tierra labrada con bordes redondeados
    ctx.fillStyle = '#5F4133';
    this.fillRoundRect(ctx, gx, gy, 84, 24, 7);
    ctx.fillStyle = '#73503E';
    this.fillRoundRect(ctx, gx + 3, gy + 2, 78, 19, 5);

    // Surcos
    ctx.strokeStyle = 'rgba(62, 39, 29, 0.65)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 2; row += 1) {
      const ry = gy + 8 + row * 8;
      ctx.beginPath();
      ctx.moveTo(gx + 7, ry);
      ctx.lineTo(gx + 77, ry);
      ctx.stroke();
    }

    // Brotes y calabacitas / flores cálidas
    const sway = Math.sin(this.elapsed * 2.1) * 1.2;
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

    // Cerco rústico de madera detrás de la huerta
    ctx.fillStyle = '#6B4837';
    for (let i = 0; i < 6; i += 1) {
      this.fillRoundRect(ctx, gx + 4 + i * 15, gy - 11, 3.5, 13, 1.5);
    }
    ctx.fillStyle = '#845B46';
    this.fillRoundRect(ctx, gx + 3, gy - 8, 80, 2.6, 1);
    this.fillRoundRect(ctx, gx + 3, gy - 4, 80, 2.2, 1);
  }

  private drawCottage(ctx: CanvasRenderingContext2D): void {
    // Cabaña de cuento en perspectiva 3/4 (pared frontal cálida + pared lateral en sombra + porche + tejas)
    const x = 696;
    const y = 314;
    const flicker = 0.88 + 0.12 * Math.sin(this.elapsed * 3.1);

    // Sombra suave proyectada sobre la colina
    ctx.fillStyle = 'rgba(34, 46, 36, 0.42)';
    ctx.beginPath();
    ctx.ellipse(x + 74, y + 98, 86, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Halo cálido que derraman las ventanas sobre el pasto y el porche
    const yardGlow = ctx.createRadialGradient(x + 62, y + 74, 8, x + 62, y + 74, 78);
    yardGlow.addColorStop(0, `rgba(255, 214, 134, ${(0.28 * flicker).toFixed(2)})`);
    yardGlow.addColorStop(1, 'rgba(255, 214, 134, 0)');
    ctx.fillStyle = yardGlow;
    ctx.beginPath();
    ctx.arc(x + 62, y + 74, 78, 0, Math.PI * 2);
    ctx.fill();

    // --- Chimenea de piedra en el lado derecho ---
    ctx.fillStyle = '#5D5B5A';
    this.fillRoundRect(ctx, x + 88, y - 30, 18, 46, 2);
    ctx.fillStyle = '#7D7B76';
    this.fillRoundRect(ctx, x + 89, y - 30, 11, 44, 2);
    // Piedras individuales sutiles
    ctx.fillStyle = '#928F88';
    ctx.fillRect(x + 91, y - 24, 5, 4);
    ctx.fillRect(x + 96, y - 16, 6, 4);
    ctx.fillRect(x + 90, y - 8, 6, 4);
    // Remate de chimenea
    ctx.fillStyle = '#4B4849';
    this.fillRoundRect(ctx, x + 85, y - 34, 24, 5, 2);

    // --- Cuerpo principal: pared frontal (soleada) + pared lateral derecha (en sombra) ---
    // Base de piedra rústica
    ctx.fillStyle = '#6B6B68';
    this.fillRoundRect(ctx, x + 10, y + 78, 86, 17, 2);
    ctx.fillStyle = '#545556';
    this.fillRoundRect(ctx, x + 94, y + 76, 42, 17, 2);

    // Pared frontal crema cálida
    const frontWall = ctx.createLinearGradient(x + 12, y + 26, x + 12, y + 80);
    frontWall.addColorStop(0, '#D9C3A4');
    frontWall.addColorStop(0.22, '#EFE0C6');
    frontWall.addColorStop(1, '#DEC9AA');
    ctx.fillStyle = frontWall;
    ctx.fillRect(x + 12, y + 26, 84, 54);

    // Gablete triangular superior de la fachada
    ctx.fillStyle = '#E5D1B4';
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 28);
    ctx.lineTo(x + 54, y - 12);
    ctx.lineTo(x + 96, y + 28);
    ctx.closePath();
    ctx.fill();

    // Pared lateral derecha (en sombra cálida violácea)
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

    // Entramado de madera (estilo medieval/cozy artesanal)
    ctx.fillStyle = '#5B3D2F';
    ctx.fillRect(x + 12, y + 26, 4, 54);
    ctx.fillRect(x + 52, y + 26, 4, 54);
    ctx.fillRect(x + 93, y + 26, 5, 55);
    ctx.fillRect(x + 131, y + 22, 4, 57);
    ctx.fillRect(x + 12, y + 26, 84, 4);
    ctx.fillRect(x + 12, y + 76, 86, 4);
    // Viga diagonal en el gablete
    ctx.strokeStyle = '#5B3D2F';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 27);
    ctx.lineTo(x + 54, y + 2);
    ctx.lineTo(x + 78, y + 27);
    ctx.stroke();

    // Sombra real proyectada por el alero del techo sobre las paredes
    ctx.fillStyle = 'rgba(54, 34, 34, 0.28)';
    ctx.fillRect(x + 12, y + 28, 84, 8);
    ctx.beginPath();
    ctx.moveTo(x + 96, y + 26);
    ctx.lineTo(x + 134, y + 22);
    ctx.lineTo(x + 134, y + 32);
    ctx.lineTo(x + 96, y + 36);
    ctx.closePath();
    ctx.fill();

    // --- Techo curvo de tejas terracota en perspectiva 3/4 ---
    // Caída lateral derecha del techo (sombra cálida con filas de tejas)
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

    // Filas suaves de tejas en el techo lateral
    ctx.strokeStyle = 'rgba(72, 30, 28, 0.36)';
    ctx.lineWidth = 1.6;
    for (let row = 1; row <= 4; row += 1) {
      const t = row / 5;
      const lx = x + 54 + t * 48;
      const ly = y - 22 + t * 52;
      const rx = x + 108 + t * 36;
      const ry = y - 24 + t * 48;
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(rx, ry);
      ctx.stroke();
    }

    // Alero frontal arqueado con borde de madera oscura + teja iluminada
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

    // Cumbrera iluminada por el atardecer
    ctx.strokeStyle = '#DF8F6C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 54, y - 22);
    ctx.lineTo(x + 108, y - 24);
    ctx.stroke();

    // --- Ventana redonda de buhardilla en el ático ---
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

    // --- Puerta arqueada con porche acogedor (izquierda de la fachada) ---
    // Escalón de piedra
    ctx.fillStyle = '#8B877E';
    this.fillRoundRect(ctx, x + 22, y + 91, 24, 5, 2);

    // Puerta arqueada de roble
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

    // Pequeña ventanita cálida y picaporte dorado en la puerta
    ctx.fillStyle = KYMOS_PALETTE.lanternWarm;
    ctx.beginPath();
    ctx.arc(x + 34, y + 62, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = KYMOS_PALETTE.honeyGold;
    ctx.beginPath();
    ctx.arc(x + 39.5, y + 76, 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Toldito / alero de porche sobre la puerta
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

    // --- Ventana principal frontal con macetero florido ---
    this.drawGlowingWindow(ctx, x + 62, y + 46, 22, 20, flicker);

    // Macetero de madera con flores bajo la ventana
    ctx.fillStyle = '#6B4634';
    this.fillRoundRect(ctx, x + 60, y + 66, 26, 6, 2);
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

    // --- Ventana lateral derecha ---
    this.drawGlowingWindow(ctx, x + 108, y + 45, 16, 17, flicker * 0.92);
  }

  private drawGlowingWindow(
    ctx: CanvasRenderingContext2D,
    wx: number,
    wy: number,
    ww: number,
    wh: number,
    flicker: number
  ): void {
    // Brillo suave alrededor del marco
    const glow = ctx.createRadialGradient(wx + ww / 2, wy + wh / 2, 3, wx + ww / 2, wy + wh / 2, 26);
    glow.addColorStop(0, `rgba(255, 218, 138, ${(0.45 * flicker).toFixed(2)})`);
    glow.addColorStop(1, 'rgba(255, 218, 138, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(wx + ww / 2, wy + wh / 2, 26, 0, Math.PI * 2);
    ctx.fill();

    // Marco exterior oscuro
    ctx.fillStyle = '#4B3126';
    this.fillRoundRect(ctx, wx - 2, wy - 2, ww + 4, wh + 4, 3);

    // Vidrio cálido degradado
    const glass = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    glass.addColorStop(0, '#FFF1C6');
    glass.addColorStop(0.55, '#FFD37D');
    glass.addColorStop(1, '#E69D4F');
    ctx.fillStyle = glass;
    this.fillRoundRect(ctx, wx, wy, ww, wh, 2);

    // Parteluz de madera
    ctx.fillStyle = '#5C3D2E';
    ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    ctx.fillRect(wx, wy + wh / 2 - 1, ww, 2);
  }

  private drawLanternPost(ctx: CanvasRenderingContext2D): void {
    // Farol de madera junto al sendero de la cabaña
    const lx = 684;
    const ly = 424;
    const flicker = 0.86 + 0.14 * Math.sin(this.elapsed * 3.6 + 1.2);
    const swing = Math.sin(this.elapsed * 1.6) * 1.2;

    // Luz sobre el sendero
    const pool = ctx.createRadialGradient(lx + 10, ly - 16, 4, lx + 10, ly - 16, 44);
    pool.addColorStop(0, `rgba(255, 222, 146, ${(0.42 * flicker).toFixed(2)})`);
    pool.addColorStop(1, 'rgba(255, 222, 146, 0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(lx + 10, ly - 16, 44, 0, Math.PI * 2);
    ctx.fill();

    // Poste
    ctx.fillStyle = '#4B3227';
    this.fillRoundRect(ctx, lx, ly - 32, 3.5, 34, 1.5);
    this.fillRoundRect(ctx, lx, ly - 32, 12, 3, 1.5);

    // Farol colgante
    const fx = lx + 10 + swing;
    const fy = ly - 25;
    ctx.strokeStyle = '#4B3227';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lx + 10, ly - 29);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    ctx.fillStyle = '#4B3227';
    this.fillRoundRect(ctx, fx - 3.5, fy, 7, 9, 2);
    ctx.fillStyle = KYMOS_PALETTE.lanternWarm;
    this.fillRoundRect(ctx, fx - 2.2, fy + 1.8, 4.4, 5.4, 1);
  }

  private drawTrees(ctx: CanvasRenderingContext2D, trees: readonly TreeDef[]): void {
    for (const tree of trees) {
      const sway = Math.sin(this.elapsed * 1.15 + tree.x * 0.03) * 2.2 * tree.scale;
      ctx.save();
      ctx.translate(tree.x, tree.y);

      // Sombra en el suelo
      ctx.fillStyle = 'rgba(32, 46, 36, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 24 * tree.scale, 6 * tree.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      if (tree.kind === 'cypress') {
        // Ciprés / pino estilizado suave
        ctx.fillStyle = '#4F362B';
        this.fillRoundRect(ctx, -3 * tree.scale, -18 * tree.scale, 6 * tree.scale, 20 * tree.scale, 2);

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

          // Borde iluminado por el sol del atardecer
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
        // Roble o abedul con copa frondosa en capas pictóricas
        const trunkColor = tree.kind === 'birch' ? '#C7B8A5' : '#563A2E';
        ctx.fillStyle = trunkColor;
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

        // Sombra profunda de la copa
        ctx.fillStyle = shadowColor;
        for (const b of blobs) {
          ctx.beginPath();
          ctx.arc((b.dx + 2) * tree.scale + sway, (b.dy + 4) * tree.scale, b.r * tree.scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Volumen medio
        ctx.fillStyle = midColor;
        for (const b of blobs) {
          ctx.beginPath();
          ctx.arc(b.dx * tree.scale + sway, b.dy * tree.scale, b.r * 0.94 * tree.scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Luz dorada del atardecer acariciando el lado izquierdo/superior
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

  private drawSmoke(ctx: CanvasRenderingContext2D): void {
    for (const puff of this.smoke) {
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

  private drawForegroundMeadow(ctx: CanvasRenderingContext2D): void {
    // Franja inferior profunda que enmarca la escena
    const baseGrad = ctx.createLinearGradient(0, SCENE_HEIGHT - 36, 0, SCENE_HEIGHT);
    baseGrad.addColorStop(0, 'rgba(46, 66, 50, 0)');
    baseGrad.addColorStop(0.55, 'rgba(42, 60, 46, 0.86)');
    baseGrad.addColorStop(1, '#273A2E');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, SCENE_HEIGHT - 36, SCENE_WIDTH, 36);

    // Briznas de pasto y flores silvestres meciendo suavemente con la brisa
    ctx.lineCap = 'round';
    for (const blade of this.grassBlades) {
      const sway = Math.sin(this.elapsed * 1.7 + blade.phase) * 3.2;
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

  private drawFireflies(ctx: CanvasRenderingContext2D): void {
    for (const fly of this.fireflies) {
      const glow = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * 2.0 + fly.phase), 2);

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

  private drawSubtlePixelGrain(ctx: CanvasRenderingContext2D): void {
    // Textura artesanal ultra sutil que da calidez táctil tipo soft-pixel sin verse cuadrada
    ctx.fillStyle = 'rgba(250, 241, 223, 0.018)';
    for (let y = 0; y < SCENE_HEIGHT; y += 4) {
      ctx.fillRect(0, y, SCENE_WIDTH, 1);
    }
  }

  private fillRoundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
    ctx.fill();
  }
}
