import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  computeDirectionalSpritePose,
  normalizeSignedAngleRad,
  resolveSpriteFacing,
  resolveWalkFrameColumn,
} from '../src/core/world';

const DEG = Math.PI / 180;

describe('player-sprite-direction (Billboard HD-2D)', () => {
  it('normaliza ángulos con signo en (-π, π]', () => {
    expect(normalizeSignedAngleRad(0)).toBeCloseTo(0);
    expect(normalizeSignedAngleRad(Math.PI)).toBeCloseTo(Math.PI);
    expect(normalizeSignedAngleRad(Math.PI * 1.5)).toBeCloseTo(-Math.PI / 2);
    expect(normalizeSignedAngleRad(-Math.PI * 1.5)).toBeCloseTo(Math.PI / 2);
  });

  it('selecciona frente, espalda, derecha e izquierda según ángulo relativo a la cámara', () => {
    const camYaw = 45 * DEG;

    // Mirando hacia la cámara (rel = 0°) -> front
    expect(resolveSpriteFacing(45 * DEG, camYaw)).toEqual({ row: 'front', flipX: false });
    // Mirando alejándose de la cámara (rel = 180°) -> back
    expect(resolveSpriteFacing(225 * DEG, camYaw)).toEqual({ row: 'back', flipX: false });
    // Mirando a la derecha de pantalla (rel = +90°) -> side sin espejar
    expect(resolveSpriteFacing(135 * DEG, camYaw)).toEqual({ row: 'side', flipX: false });
    // Mirando a la izquierda de pantalla (rel = -90°) -> side espejado
    expect(resolveSpriteFacing(-45 * DEG, camYaw)).toEqual({ row: 'side', flipX: true });
  });

  it('mantiene la orientación con histéresis cerca de las diagonales 45° / 135°', () => {
    const camYaw = 0;
    const prevFront = { row: 'front' as const, flipX: false };

    // A 48° todavía dentro de la banda de histéresis (±6° alrededor de 45°)
    expect(resolveSpriteFacing(48 * DEG, camYaw, prevFront)).toEqual(prevFront);
    // A 53° ya supera el margen y cambia limpiamente a perfil derecho
    expect(resolveSpriteFacing(53 * DEG, camYaw, prevFront)).toEqual({
      row: 'side',
      flipX: false,
    });
  });

  it('actualiza la vista del personaje quieto cuando la cámara rota 360° con Q/E', () => {
    const facingSouth = 0;

    expect(resolveSpriteFacing(facingSouth, 0).row).toBe('front');
    expect(resolveSpriteFacing(facingSouth, -90 * DEG)).toEqual({ row: 'side', flipX: false });
    expect(resolveSpriteFacing(facingSouth, 180 * DEG).row).toBe('back');
    expect(resolveSpriteFacing(facingSouth, 90 * DEG)).toEqual({ row: 'side', flipX: true });
  });

  it('cicla los 4 tiempos de caminata (Paso A -> Neutro -> Paso B -> Neutro) y vuelve a 0 al detenerse', () => {
    expect(resolveWalkFrameColumn(false, 2.5)).toBe(0);
    expect(resolveWalkFrameColumn(true, 0.1)).toBe(1);
    expect(resolveWalkFrameColumn(true, Math.PI * 0.6)).toBe(0);
    expect(resolveWalkFrameColumn(true, Math.PI * 1.1)).toBe(2);
    expect(resolveWalkFrameColumn(true, Math.PI * 1.7)).toBe(0);
  });

  it('calcula pose completa (rowIndex, colIndex y flipX) lista para el atlas 3×3', () => {
    const pose = computeDirectionalSpritePose(-90 * DEG, 0, true, Math.PI * 1.15);
    expect(pose).toEqual({
      row: 'side',
      rowIndex: 1,
      colIndex: 2,
      flipX: true,
    });
  });

  it('cuenta con los archivos PNG optimizados del personaje piloto Vulpes-Cervus', () => {
    const sheetPath = resolve(
      process.cwd(),
      'public/assets/characters/vulpes-cervus/spritesheet.png'
    );
    const portraitPath = resolve(
      process.cwd(),
      'public/assets/characters/vulpes-cervus/portrait.png'
    );

    expect(existsSync(sheetPath)).toBe(true);
    expect(existsSync(portraitPath)).toBe(true);
    expect(statSync(sheetPath).size).toBeGreaterThan(5000);
    expect(statSync(portraitPath).size).toBeGreaterThan(2000);
  });
});
