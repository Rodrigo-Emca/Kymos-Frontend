export type PreviewDirection = 'front' | 'side' | 'back';

const ROW_BY_DIRECTION: Readonly<Record<PreviewDirection, number>> = {
  front: 0,
  side: 1,
  back: 2,
};

/** Secuencia de 4 tiempos idéntica al mundo 3D: Paso A -> Neutro -> Paso B -> Neutro. */
const WALK_SEQUENCE: readonly number[] = [1, 0, 2, 0];
const WALK_STEP_SECONDS = 0.2;
const ATLAS_COLS = 3;
const ATLAS_ROWS = 3;

/**
 * Visor liviano en Canvas 2D del spritesheet `3×3` Soft Pixel Art para la pantalla de
 * creación de personaje (permite girar Frente/Perfil/Espalda y alternar Quieto/Caminar).
 */
export class CharacterSpritePreview {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D | null;
  private readonly imageCache = new Map<string, HTMLImageElement>();

  private currentUrl = '';
  private currentImage: HTMLImageElement | null = null;
  private direction: PreviewDirection = 'front';
  private walking = true;
  private elapsedSec = 0;
  private lastTimestamp = 0;
  private rafId: number | null = null;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (this.ctx) {
      this.ctx.imageSmoothingEnabled = false;
    }
    this.startLoop();
  }

  public setSpriteSheet(url: string): void {
    if (this.currentUrl === url) return;
    this.currentUrl = url;

    const cached = this.imageCache.get(url);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      this.currentImage = cached;
      this.drawFrame();
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (this.disposed) return;
      this.imageCache.set(url, img);
      if (this.currentUrl === url) {
        this.currentImage = img;
        this.drawFrame();
      }
    };
    img.src = url;
    this.imageCache.set(url, img);
  }

  public setDirection(direction: PreviewDirection): void {
    this.direction = direction;
    this.drawFrame();
  }

  public getDirection(): PreviewDirection {
    return this.direction;
  }

  public setWalking(walking: boolean): void {
    this.walking = walking;
    if (!walking) {
      this.elapsedSec = 0;
    }
    this.drawFrame();
  }

  public isWalking(): boolean {
    return this.walking;
  }

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private startLoop(): void {
    const tick = (timestamp: number): void => {
      if (this.disposed) return;
      if (this.lastTimestamp === 0) {
        this.lastTimestamp = timestamp;
      }
      const dt = Math.min(0.1, Math.max(0, (timestamp - this.lastTimestamp) / 1000));
      this.lastTimestamp = timestamp;

      if (this.walking) {
        this.elapsedSec += dt;
      }
      this.drawFrame();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  private drawFrame(): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Sombra suave de contacto en el pedestal
    ctx.save();
    ctx.fillStyle = 'rgba(34, 24, 20, 0.34)';
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.88, w * 0.24, h * 0.055, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const img = this.currentImage;
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cellW = img.naturalWidth / ATLAS_COLS;
    const cellH = img.naturalHeight / ATLAS_ROWS;
    const row = ROW_BY_DIRECTION[this.direction];
    const col = this.walking
      ? WALK_SEQUENCE[Math.floor(this.elapsedSec / WALK_STEP_SECONDS) % WALK_SEQUENCE.length]
      : 0;

    // Sutil respiración en reposo o leve rebote al caminar
    const bobY = this.walking
      ? Math.abs(Math.sin((this.elapsedSec / WALK_STEP_SECONDS) * Math.PI)) * -3
      : Math.sin(performance.now() * 0.0032) * -1.2;

    const drawSize = Math.min(w, h) * 0.92;
    const dstX = Math.round((w - drawSize) * 0.5);
    const dstY = Math.round(h * 0.91 - drawSize + bobY);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      img,
      col * cellW,
      row * cellH,
      cellW,
      cellH,
      dstX,
      dstY,
      Math.round(drawSize),
      Math.round(drawSize)
    );
  }
}
