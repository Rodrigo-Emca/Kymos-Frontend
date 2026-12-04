import * as THREE from 'three';
import { getAssetById } from '../../assets/library';
import {
  getOppositeCorner,
  type DiagonalTileOverlay,
  type MapDocument,
  type TileSplitCorner,
} from '../../core/map-editor';
import type { PixelMaterialPalette } from './pixel-textures';
import type { EditorTextureCache } from './texture-cache';
import {
  createLandTrianglePrismGeometry,
  createWaterTrianglePlaneGeometry,
} from './triangle-geometry';

export const WATER_SURFACE_Y = -0.15;
const LAND_BLOCK_HEIGHT = 0.24;
const ALL_CORNERS: readonly TileSplitCorner[] = ['nw', 'ne', 'sw', 'se'];

export function isWaterTerrainId(terrainId: string | null | undefined): boolean {
  return terrainId === 'terrain-water-pond' || terrainId === 'terrain-water-river';
}

/**
 * Renderiza toda la grilla de terrenos del mapa usando `InstancedMesh` agrupado por tipo:
 * - Tiles cuadrados de tierra/pasto/arena: bloques 3D finos con cara superior Soft Pixel Art
 *   y taludes laterales de tierra.
 * - Tiles con división diagonal (`diagonalTiles`): dos prismas/planos triangulares exactos
 *   con orillas 3D diagonales a 45° para curvas de río, estanques orgánicos y caminos diagonales.
 * - Grilla de cuadrados (`G`) y subdivisión triangular opcional (`T`).
 */
export class TerrainMeshLayer {
  public readonly group = new THREE.Group();

  private readonly textureCache: EditorTextureCache;
  private readonly pixelPalette: PixelMaterialPalette;
  private readonly landBlockGeometry: THREE.BoxGeometry;
  private readonly waterPlaneGeometry: THREE.PlaneGeometry;
  private readonly landTriGeometries: Record<TileSplitCorner, THREE.BufferGeometry>;
  private readonly waterTriGeometries: Record<TileSplitCorner, THREE.BufferGeometry>;

  private readonly terrainGroup = new THREE.Group();
  private readonly squareGridGroup = new THREE.Group();
  private readonly triangleGridGroup = new THREE.Group();
  private readonly frameGroup = new THREE.Group();

  private readonly ownedMaterials: THREE.Material[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private gridVisible = true;
  private triangleGridVisible = true;

  constructor(textureCache: EditorTextureCache, pixelPalette: PixelMaterialPalette) {
    this.textureCache = textureCache;
    this.pixelPalette = pixelPalette;

    this.landBlockGeometry = new THREE.BoxGeometry(1, LAND_BLOCK_HEIGHT, 1);
    this.waterPlaneGeometry = new THREE.PlaneGeometry(1, 1);
    this.waterPlaneGeometry.rotateX(-Math.PI / 2);

    this.landTriGeometries = {
      nw: createLandTrianglePrismGeometry('nw', LAND_BLOCK_HEIGHT),
      ne: createLandTrianglePrismGeometry('ne', LAND_BLOCK_HEIGHT),
      sw: createLandTrianglePrismGeometry('sw', LAND_BLOCK_HEIGHT),
      se: createLandTrianglePrismGeometry('se', LAND_BLOCK_HEIGHT),
    };
    this.waterTriGeometries = {
      nw: createWaterTrianglePlaneGeometry('nw'),
      ne: createWaterTrianglePlaneGeometry('ne'),
      sw: createWaterTrianglePlaneGeometry('sw'),
      se: createWaterTrianglePlaneGeometry('se'),
    };

    this.group.add(this.frameGroup);
    this.group.add(this.terrainGroup);
    this.group.add(this.squareGridGroup);
    this.group.add(this.triangleGridGroup);
  }

  public rebuild(map: MapDocument): void {
    this.clearDynamicMeshes();
    this.buildTerrainInstances(map);
    this.buildDioramaBase(map.width, map.height);
    this.buildGridLines(map.width, map.height);
    this.syncGridVisibility();
  }

  public setGridVisible(visible: boolean): void {
    this.gridVisible = visible;
    this.syncGridVisibility();
  }

  public isGridVisible(): boolean {
    return this.gridVisible;
  }

  public setTriangleGridVisible(visible: boolean): void {
    this.triangleGridVisible = visible;
    this.syncGridVisibility();
  }

  public isTriangleGridVisible(): boolean {
    return this.triangleGridVisible;
  }

  public dispose(): void {
    this.clearDynamicMeshes();
    this.landBlockGeometry.dispose();
    this.waterPlaneGeometry.dispose();
    for (const corner of ALL_CORNERS) {
      this.landTriGeometries[corner].dispose();
      this.waterTriGeometries[corner].dispose();
    }
  }

  private syncGridVisibility(): void {
    this.squareGridGroup.visible = this.gridVisible;
    this.triangleGridGroup.visible = this.gridVisible && this.triangleGridVisible;
  }

  private createTerrainTopMaterial(terrainId: string): THREE.MeshLambertMaterial {
    const asset = getAssetById(terrainId);
    const texture = asset?.spriteUrl ? this.textureCache.getTexture(asset.spriteUrl) : undefined;
    const mat = new THREE.MeshLambertMaterial({
      map: texture ?? null,
      color: texture ? 0xffffff : new THREE.Color(asset?.colorHint ?? '#7c964c'),
    });
    this.ownedMaterials.push(mat);
    return mat;
  }

  private buildTerrainInstances(map: MapDocument): void {
    const diagonalByCell = new Map<number, DiagonalTileOverlay>();
    for (const entry of map.diagonalTiles ?? []) {
      diagonalByCell.set(entry.y * map.width + entry.x, entry);
    }

    const paletteLen = map.terrainPalette.length;
    const squareCounts = new Uint32Array(paletteLen);

    for (let i = 0; i < map.terrainCells.length; i += 1) {
      if (diagonalByCell.has(i)) continue;
      const idx = map.terrainCells[i];
      if (idx >= 0 && idx < paletteLen) {
        squareCounts[idx] += 1;
      }
    }

    // Reutilizamos materiales por terrainId entre tiles cuadrados y triangulares
    const topMaterialsById = new Map<string, THREE.MeshLambertMaterial>();
    const getTopMat = (terrainId: string): THREE.MeshLambertMaterial => {
      const existing = topMaterialsById.get(terrainId);
      if (existing) return existing;
      const created = this.createTerrainTopMaterial(terrainId);
      topMaterialsById.set(terrainId, created);
      return created;
    };

    // 1. Tiles cuadrados normales (InstancedMesh por tipo de terreno)
    const squareMeshes: Array<THREE.InstancedMesh | null> = new Array(paletteLen).fill(null);
    const isWaterPalette: boolean[] = new Array(paletteLen).fill(false);
    const writeIndex = new Uint32Array(paletteLen);

    for (let p = 0; p < paletteLen; p += 1) {
      const count = squareCounts[p];
      if (count === 0) continue;

      const terrainId = map.terrainPalette[p];
      const water = isWaterTerrainId(terrainId);
      isWaterPalette[p] = water;

      const topMaterial = getTopMat(terrainId);
      const geometry = water ? this.waterPlaneGeometry : this.landBlockGeometry;
      const material: THREE.Material | THREE.Material[] = water
        ? topMaterial
        : [
            this.pixelPalette.earthBank,
            this.pixelPalette.earthBank,
            topMaterial,
            this.pixelPalette.earthBank,
            this.pixelPalette.earthBank,
            this.pixelPalette.earthBank,
          ];

      const instanced = new THREE.InstancedMesh(geometry, material, count);
      instanced.frustumCulled = false;
      instanced.receiveShadow = true;
      squareMeshes[p] = instanced;
      this.terrainGroup.add(instanced);
    }

    const matrix = new THREE.Matrix4();
    const landCenterY = -LAND_BLOCK_HEIGHT / 2;

    for (let y = 0; y < map.height; y += 1) {
      for (let x = 0; x < map.width; x += 1) {
        const cellIndex = y * map.width + x;
        if (diagonalByCell.has(cellIndex)) continue;

        const paletteIdx = map.terrainCells[cellIndex];
        const mesh = squareMeshes[paletteIdx];
        if (!mesh) continue;

        const instanceIdx = writeIndex[paletteIdx];
        writeIndex[paletteIdx] = instanceIdx + 1;

        const tileY = isWaterPalette[paletteIdx] ? WATER_SURFACE_Y : landCenterY;
        matrix.makeTranslation(x + 0.5, tileY, y + 0.5);
        mesh.setMatrixAt(instanceIdx, matrix);
      }
    }

    for (const mesh of squareMeshes) {
      if (mesh) {
        mesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 2. Tiles divididos en triángulos diagonales (InstancedMesh por terrainId + corner)
    if (diagonalByCell.size === 0) return;

    type TriBucket = {
      terrainId: string;
      corner: TileSplitCorner;
      coords: Array<{ x: number; y: number }>;
    };
    const triBuckets = new Map<string, TriBucket>();

    const pushTriangle = (x: number, y: number, corner: TileSplitCorner, terrainId: string) => {
      const key = `${terrainId}::${corner}`;
      const bucket = triBuckets.get(key);
      if (bucket) {
        bucket.coords.push({ x, y });
      } else {
        triBuckets.set(key, { terrainId, corner, coords: [{ x, y }] });
      }
    };

    for (const [cellIndex, overlay] of diagonalByCell.entries()) {
      const baseTerrainId = map.terrainPalette[map.terrainCells[cellIndex]] ?? map.baseTerrainId;
      pushTriangle(overlay.x, overlay.y, overlay.corner, overlay.terrainId);
      pushTriangle(overlay.x, overlay.y, getOppositeCorner(overlay.corner), baseTerrainId);
    }

    for (const bucket of triBuckets.values()) {
      const water = isWaterTerrainId(bucket.terrainId);
      const topMaterial = getTopMat(bucket.terrainId);
      const geometry = water
        ? this.waterTriGeometries[bucket.corner]
        : this.landTriGeometries[bucket.corner];
      const material: THREE.Material | THREE.Material[] = water
        ? topMaterial
        : [topMaterial, this.pixelPalette.earthBank];

      const instanced = new THREE.InstancedMesh(geometry, material, bucket.coords.length);
      instanced.frustumCulled = false;
      instanced.receiveShadow = true;

      const triY = water ? WATER_SURFACE_Y : 0;
      for (let i = 0; i < bucket.coords.length; i += 1) {
        const { x, y } = bucket.coords[i];
        matrix.makeTranslation(x + 0.5, triY, y + 0.5);
        instanced.setMatrixAt(i, matrix);
      }
      instanced.instanceMatrix.needsUpdate = true;
      this.terrainGroup.add(instanced);
    }
  }

  private buildDioramaBase(width: number, height: number): void {
    const thickness = 1.65;
    const baseGeo = new THREE.BoxGeometry(width + 0.36, thickness, height + 0.36);
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x3b2a21 });
    this.ownedGeometries.push(baseGeo);
    this.ownedMaterials.push(baseMat);

    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.set(width / 2, -LAND_BLOCK_HEIGHT - thickness / 2, height / 2);
    baseMesh.receiveShadow = true;
    this.frameGroup.add(baseMesh);

    const borderPoints = [
      new THREE.Vector3(0, 0.015, 0),
      new THREE.Vector3(width, 0.015, 0),
      new THREE.Vector3(width, 0.015, height),
      new THREE.Vector3(0, 0.015, height),
      new THREE.Vector3(0, 0.015, 0),
    ];
    const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints);
    const borderMat = new THREE.LineBasicMaterial({
      color: 0xf3c784,
      transparent: true,
      opacity: 0.55,
    });
    this.ownedGeometries.push(borderGeo);
    this.ownedMaterials.push(borderMat);
    this.frameGroup.add(new THREE.Line(borderGeo, borderMat));
  }

  private buildGridLines(width: number, height: number): void {
    const minorPositions: number[] = [];
    const majorPositions: number[] = [];
    const y = 0.01;

    for (let x = 0; x <= width; x += 1) {
      const target = x % 8 === 0 ? majorPositions : minorPositions;
      target.push(x, y, 0, x, y, height);
    }

    for (let z = 0; z <= height; z += 1) {
      const target = z % 8 === 0 ? majorPositions : minorPositions;
      target.push(0, y, z, width, y, z);
    }

    const minorGeo = new THREE.BufferGeometry();
    minorGeo.setAttribute('position', new THREE.Float32BufferAttribute(minorPositions, 3));
    const minorMat = new THREE.LineBasicMaterial({
      color: 0xfaf1df,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    this.ownedGeometries.push(minorGeo);
    this.ownedMaterials.push(minorMat);
    this.squareGridGroup.add(new THREE.LineSegments(minorGeo, minorMat));

    const majorGeo = new THREE.BufferGeometry();
    majorGeo.setAttribute('position', new THREE.Float32BufferAttribute(majorPositions, 3));
    const majorMat = new THREE.LineBasicMaterial({
      color: 0xf3c784,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.ownedGeometries.push(majorGeo);
    this.ownedMaterials.push(majorMat);
    this.squareGridGroup.add(new THREE.LineSegments(majorGeo, majorMat));

    // Subdivisión diagonal en triángulos (diagonales continuas a 45° a lo largo del mapa)
    const diagPositions: number[] = [];
    const dy = 0.011;

    // Diagonales `\` (x - z = k)
    for (let k = -(height - 1); k <= width - 1; k += 1) {
      const x1 = Math.max(0, k);
      const z1 = x1 - k;
      const x2 = Math.min(width, height + k);
      const z2 = x2 - k;
      diagPositions.push(x1, dy, z1, x2, dy, z2);
    }

    // Diagonales `/` (x + z = s)
    for (let s = 1; s <= width + height - 1; s += 1) {
      const x1 = Math.max(0, s - height);
      const z1 = s - x1;
      const x2 = Math.min(width, s);
      const z2 = s - x2;
      diagPositions.push(x1, dy, z1, x2, dy, z2);
    }

    const diagGeo = new THREE.BufferGeometry();
    diagGeo.setAttribute('position', new THREE.Float32BufferAttribute(diagPositions, 3));
    const diagMat = new THREE.LineBasicMaterial({
      color: 0xffdf9e,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
    });
    this.ownedGeometries.push(diagGeo);
    this.ownedMaterials.push(diagMat);
    this.triangleGridGroup.add(new THREE.LineSegments(diagGeo, diagMat));
  }

  private clearDynamicMeshes(): void {
    this.terrainGroup.clear();
    this.squareGridGroup.clear();
    this.triangleGridGroup.clear();
    this.frameGroup.clear();

    for (const mat of this.ownedMaterials) {
      mat.dispose();
    }
    this.ownedMaterials.length = 0;

    for (const geo of this.ownedGeometries) {
      geo.dispose();
    }
    this.ownedGeometries.length = 0;
  }
}
