import { KYMOS_PALETTE } from '../../config/theme';
import { SCENE_HEIGHT, SCENE_WIDTH } from './constants';

export interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  radius: number;
}

export interface Cloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
  puffs: ReadonlyArray<{ dx: number; dy: number; rx: number; ry: number }>;
}

export interface SmokePuff {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  drift: number;
  wobblePhase: number;
}

export interface Star {
  x: number;
  y: number;
  phase: number;
  size: number;
}

export interface Bird {
  x: number;
  y: number;
  speed: number;
  wingPhase: number;
  scale: number;
}

export interface GrassBlade {
  x: number;
  baseY: number;
  height: number;
  lean: number;
  phase: number;
  color: string;
  flowerColor?: string;
}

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

export function createClouds(): Cloud[] {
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

export function createStars(): Star[] {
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

export function createBirds(): Bird[] {
  return [
    { x: 210, y: 158, speed: 15, wingPhase: 0.2, scale: 1.0 },
    { x: 228, y: 165, speed: 15, wingPhase: 1.4, scale: 0.82 },
    { x: 242, y: 155, speed: 15, wingPhase: 2.3, scale: 0.72 },
  ];
}

export function createInitialSmoke(): SmokePuff[] {
  const puffs: SmokePuff[] = [];
  for (let i = 0; i < 4; i += 1) {
    puffs.push({
      x: 794 + i * 9,
      y: 288 - i * 16,
      age: i * 1.1,
      maxAge: 6.2,
      drift: 8,
      wobblePhase: i * 1.3,
    });
  }
  return puffs;
}

export function createGrassBlades(): GrassBlade[] {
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
