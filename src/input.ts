import type { Vector2 } from './types';

export interface InputCallbacks {
  onTogglePause?: () => void;
  onReset?: () => void;
  onEscape?: () => void;
  onToggleFullscreen?: () => void;
}

const MOVEMENT_CODES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
]);

export class InputManager {
  private readonly pressedKeys = new Set<string>();
  private readonly callbacks: InputCallbacks;
  private touchVector: Vector2 = { x: 0, y: 0 };

  constructor(callbacks: InputCallbacks = {}) {
    this.callbacks = callbacks;
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
  }

  public setTouchVector(vector: Vector2): void {
    const x = Number.isFinite(vector.x) ? vector.x : 0;
    const y = Number.isFinite(vector.y) ? vector.y : 0;
    const magnitude = Math.hypot(x, y);

    if (magnitude > 1) {
      this.touchVector = { x: x / magnitude, y: y / magnitude };
    } else {
      this.touchVector = { x, y };
    }
  }

  public getMovementVector(): Vector2 {
    let x = 0;
    let y = 0;

    if (this.pressedKeys.has('ArrowLeft') || this.pressedKeys.has('KeyA')) {
      x -= 1;
    }
    if (this.pressedKeys.has('ArrowRight') || this.pressedKeys.has('KeyD')) {
      x += 1;
    }
    if (this.pressedKeys.has('ArrowUp') || this.pressedKeys.has('KeyW')) {
      y -= 1;
    }
    if (this.pressedKeys.has('ArrowDown') || this.pressedKeys.has('KeyS')) {
      y += 1;
    }

    // Normaliza la diagonal para mantener una velocidad constante en todas las direcciones
    if (x !== 0 && y !== 0) {
      const invSqrt2 = Math.SQRT1_2;
      x *= invSqrt2;
      y *= invSqrt2;
    }

    if (x !== 0 || y !== 0) {
      return { x, y };
    }

    return { ...this.touchVector };
  }

  public clear(): void {
    this.pressedKeys.clear();
    this.touchVector = { x: 0, y: 0 };
  }

  public destroy(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (MOVEMENT_CODES.has(event.code) || event.code === 'Space') {
      event.preventDefault();
    }

    if (!event.repeat) {
      if (event.code === 'KeyP' || event.code === 'Space') {
        this.callbacks.onTogglePause?.();
      } else if (event.code === 'KeyR') {
        this.callbacks.onReset?.();
      } else if (event.code === 'Escape') {
        this.callbacks.onEscape?.();
      } else if (event.code === 'KeyF') {
        this.callbacks.onToggleFullscreen?.();
      }
    }

    this.pressedKeys.add(event.code);
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    this.pressedKeys.delete(event.code);
  };

  private readonly handleBlur = (): void => {
    this.pressedKeys.clear();
    this.touchVector = { x: 0, y: 0 };
  };
}
