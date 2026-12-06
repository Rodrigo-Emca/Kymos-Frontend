import { SCENE_HEIGHT, SCENE_WIDTH } from './constants';
import { drawCottage, drawLanternPost } from './cottage-layer';
import {
  drawFireflies,
  drawForegroundMeadow,
  drawSmoke,
  drawSubtlePixelGrain,
} from './foreground-layer';
import {
  drawMountainsAndMist,
  drawStreamAndPath,
  drawTrees,
  drawValleyHills,
  MID_TREES,
  NEAR_TREES,
} from './landscape-layer';
import {
  createBirds,
  createClouds,
  createFireflies,
  createGrassBlades,
  createInitialSmoke,
  createStars,
  type Bird,
  type Cloud,
  type Firefly,
  type GrassBlade,
  type SmokePuff,
  type Star,
} from './particles';
import { drawGardenPatch, drawStoneArch } from './props-layer';
import { drawBirds, drawClouds, drawSky, drawStarsAndSun } from './sky-layer';

export { createFireflies, SCENE_HEIGHT, SCENE_WIDTH };
export type { Firefly };

/**
 * Orquestador ligero de la escena viva de inicio de Kymos.
 * Cada capa visual vive en su propio módulo para facilitar correcciones quirúrgicas.
 */
export class KymosTitleScene {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly fireflies: Firefly[];
  private readonly clouds: Cloud[];
  private readonly stars: Star[];
  private readonly birds: Bird[];
  private readonly grassBlades: GrassBlade[];
  private readonly smoke: SmokePuff[];

  private rafId: number | null = null;
  private lastTimestamp = 0;
  private elapsed = 0;
  private smokeTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    canvas.width = SCENE_WIDTH;
    canvas.height = SCENE_HEIGHT;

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
    this.smoke = createInitialSmoke();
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
      if (cloud.x > SCENE_WIDTH + 160) cloud.x = -190;
    }

    for (const bird of this.birds) {
      bird.x += bird.speed * dt;
      bird.wingPhase += dt * 4.2;
      if (bird.x > SCENE_WIDTH + 60) bird.x = -60;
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
      if (puff.age >= puff.maxAge) this.smoke.splice(i, 1);
    }
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);

    drawSky(ctx);
    drawStarsAndSun(ctx, this.stars, this.elapsed);
    drawClouds(ctx, this.clouds);
    drawBirds(ctx, this.birds);
    drawMountainsAndMist(ctx);
    drawValleyHills(ctx);
    drawStreamAndPath(ctx, this.elapsed);
    drawTrees(ctx, MID_TREES, this.elapsed);
    drawStoneArch(ctx, this.elapsed);
    drawGardenPatch(ctx, this.elapsed);
    drawSmoke(ctx, this.smoke);
    drawCottage(ctx, this.elapsed);
    drawLanternPost(ctx, this.elapsed);
    drawTrees(ctx, NEAR_TREES, this.elapsed);
    drawForegroundMeadow(ctx, this.grassBlades, this.elapsed);
    drawFireflies(ctx, this.fireflies, this.elapsed);
    drawSubtlePixelGrain(ctx);
  }
}
