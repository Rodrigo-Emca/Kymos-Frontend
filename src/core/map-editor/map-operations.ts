import type { TileFootprint } from '../../assets/library/types';
import { generateMapId, getTerrainAt, isInBounds } from './map-factory';
import type {
  BrushSize,
  DiagonalTileOverlay,
  MapDocument,
  ObjectRotation,
  PlacedObject,
  PlaceObjectInput,
  TileSplitCorner,
} from './types';

export function getOppositeCorner(corner: TileSplitCorner): TileSplitCorner {
  switch (corner) {
    case 'nw':
      return 'se';
    case 'se':
      return 'nw';
    case 'ne':
      return 'sw';
    case 'sw':
      return 'ne';
  }
}

export function getDiagonalTileAt(
  map: MapDocument,
  x: number,
  y: number
): DiagonalTileOverlay | null {
  const list = map.diagonalTiles;
  if (!list || list.length === 0) return null;
  return list.find((entry) => entry.x === x && entry.y === y) ?? null;
}

export function clearDiagonalTileAt(map: MapDocument, x: number, y: number): boolean {
  const list = map.diagonalTiles;
  if (!list || list.length === 0) return false;
  const idx = list.findIndex((entry) => entry.x === x && entry.y === y);
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}

function ensurePaletteIndex(map: MapDocument, terrainId: string): number {
  const existing = map.terrainPalette.indexOf(terrainId);
  if (existing !== -1) return existing;
  map.terrainPalette.push(terrainId);
  return map.terrainPalette.length - 1;
}

function touchUpdatedAt(map: MapDocument, nowIso?: string): void {
  map.updatedAt = nowIso ?? new Date().toISOString();
}

export function paintTerrainTile(
  map: MapDocument,
  x: number,
  y: number,
  terrainId: string,
  nowIso?: string
): boolean {
  if (!isInBounds(map, x, y) || !terrainId.trim()) return false;

  const cellIndex = y * map.width + x;
  const targetPaletteIndex = ensurePaletteIndex(map, terrainId);
  const clearedDiagonal = clearDiagonalTileAt(map, x, y);
  if (map.terrainCells[cellIndex] === targetPaletteIndex && !clearedDiagonal) return false;

  map.terrainCells[cellIndex] = targetPaletteIndex;
  touchUpdatedAt(map, nowIso);
  return true;
}

/**
 * Pinta únicamente la mitad triangular (`nw`, `ne`, `sw` o `se`) de un tile cuadrado.
 * - Si coincide con el terreno base del tile, limpia la división diagonal.
 * - Si el triángulo opuesto ya tenía el mismo terreno, fusiona ambos en un tile completo.
 */
export function paintTerrainTriangle(
  map: MapDocument,
  x: number,
  y: number,
  corner: TileSplitCorner,
  terrainId: string,
  nowIso?: string
): boolean {
  const cleanId = terrainId.trim();
  if (!isInBounds(map, x, y) || !cleanId) return false;

  const baseTerrain = getTerrainAt(map, x, y);
  const existing = getDiagonalTileAt(map, x, y);

  if (baseTerrain === cleanId) {
    if (!existing) return false;
    clearDiagonalTileAt(map, x, y);
    touchUpdatedAt(map, nowIso);
    return true;
  }

  if (existing && existing.corner === getOppositeCorner(corner) && existing.terrainId === cleanId) {
    return paintTerrainTile(map, x, y, cleanId, nowIso);
  }

  if (existing && existing.corner === corner && existing.terrainId === cleanId) {
    return false;
  }

  ensurePaletteIndex(map, cleanId);
  if (!map.diagonalTiles) {
    map.diagonalTiles = [];
  }

  if (existing) {
    existing.corner = corner;
    existing.terrainId = cleanId;
  } else {
    map.diagonalTiles.push({ x, y, corner, terrainId: cleanId });
  }

  touchUpdatedAt(map, nowIso);
  return true;
}

export function paintTerrainBrush(
  map: MapDocument,
  centerX: number,
  centerY: number,
  terrainId: string,
  brushSize: BrushSize = 1,
  nowIso?: string
): number {
  if (!terrainId.trim()) return 0;

  const radius = Math.floor(brushSize / 2);
  let changed = 0;

  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      if (paintTerrainTile(map, centerX + dx, centerY + dy, terrainId, nowIso)) {
        changed += 1;
      }
    }
  }

  return changed;
}

export function floodFillTerrain(
  map: MapDocument,
  startX: number,
  startY: number,
  terrainId: string,
  nowIso?: string
): number {
  if (!isInBounds(map, startX, startY) || !terrainId.trim()) return 0;

  const sourceTerrain = getTerrainAt(map, startX, startY);
  if (!sourceTerrain || sourceTerrain === terrainId) return 0;

  const sourceIndex = map.terrainPalette.indexOf(sourceTerrain);
  const targetIndex = ensurePaletteIndex(map, terrainId);
  const visited = new Uint8Array(map.width * map.height);
  const queue: number[] = [startY * map.width + startX];
  let head = 0;
  let changed = 0;

  while (head < queue.length) {
    const idx = queue[head];
    head += 1;

    if (visited[idx] === 1) continue;
    visited[idx] = 1;

    if (map.terrainCells[idx] !== sourceIndex) continue;

    map.terrainCells[idx] = targetIndex;
    changed += 1;

    const cx = idx % map.width;
    const cy = Math.floor(idx / map.width);

    if (cx > 0) queue.push(idx - 1);
    if (cx + 1 < map.width) queue.push(idx + 1);
    if (cy > 0) queue.push(idx - map.width);
    if (cy + 1 < map.height) queue.push(idx + map.width);
  }

  if (changed > 0) touchUpdatedAt(map, nowIso);
  return changed;
}

export function getRotatedFootprint(
  footprint: TileFootprint,
  rotation: ObjectRotation
): TileFootprint {
  if (rotation === 90 || rotation === 270) {
    return { width: footprint.height, height: footprint.width };
  }
  return { width: footprint.width, height: footprint.height };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function findObjectAt(map: MapDocument, x: number, y: number): PlacedObject | null {
  for (let i = map.objects.length - 1; i >= 0; i -= 1) {
    const obj = map.objects[i];
    const span = getRotatedFootprint(obj.footprint, obj.rotation);
    if (x >= obj.x && x < obj.x + span.width && y >= obj.y && y < obj.y + span.height) {
      return obj;
    }
  }
  return null;
}

export function canPlaceObject(
  map: MapDocument,
  x: number,
  y: number,
  footprint: TileFootprint,
  rotation: ObjectRotation = 0
): boolean {
  if (footprint.width < 1 || footprint.height < 1) return false;
  const span = getRotatedFootprint(footprint, rotation);

  if (
    !isInBounds(map, x, y) ||
    !isInBounds(map, x + span.width - 1, y + span.height - 1)
  ) {
    return false;
  }

  for (const existing of map.objects) {
    const existingSpan = getRotatedFootprint(existing.footprint, existing.rotation);
    if (
      rectsOverlap(
        x,
        y,
        span.width,
        span.height,
        existing.x,
        existing.y,
        existingSpan.width,
        existingSpan.height
      )
    ) {
      return false;
    }
  }

  return true;
}

export function placeObject(
  map: MapDocument,
  input: PlaceObjectInput,
  nowIso?: string
): PlacedObject | null {
  const rotation: ObjectRotation = input.rotation ?? 0;
  if (!input.assetId.trim()) return null;
  if (!canPlaceObject(map, input.x, input.y, input.footprint, rotation)) return null;

  const placed: PlacedObject = {
    uid: input.uid ?? generateMapId('obj'),
    assetId: input.assetId,
    x: input.x,
    y: input.y,
    rotation,
    footprint: { width: input.footprint.width, height: input.footprint.height },
  };

  map.objects.push(placed);
  touchUpdatedAt(map, nowIso);
  return placed;
}

export function removeObjectAt(
  map: MapDocument,
  x: number,
  y: number,
  nowIso?: string
): PlacedObject | null {
  const target = findObjectAt(map, x, y);
  if (!target) return null;

  const index = map.objects.findIndex((item) => item.uid === target.uid);
  if (index === -1) return null;

  map.objects.splice(index, 1);
  touchUpdatedAt(map, nowIso);
  return target;
}

export function removeObjectByUid(map: MapDocument, uid: string, nowIso?: string): boolean {
  const index = map.objects.findIndex((item) => item.uid === uid);
  if (index === -1) return false;

  map.objects.splice(index, 1);
  touchUpdatedAt(map, nowIso);
  return true;
}
