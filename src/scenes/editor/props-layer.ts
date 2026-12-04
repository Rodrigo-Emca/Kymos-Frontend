import * as THREE from 'three';
import { getAssetById, type AssetDefinition, type TileFootprint } from '../../assets/library';
import {
  getRotatedFootprint,
  getTerrainAt,
  type MapDocument,
  type TileCoord,
  type TileSplitCorner,
} from '../../core/map-editor';
import { footprintCenterToWorld, ISO_PITCH_RAD } from './camera-math';
import type { PixelMaterialPalette } from './pixel-textures';
import { buildStructureModel, disposeObject3DGeometries } from './structure-models';
import { isWaterTerrainId, WATER_SURFACE_Y } from './terrain-mesh';
import type { EditorTextureCache } from './texture-cache';
import { CORNER_TRIANGLES_LOCAL, createWaterTrianglePlaneGeometry } from './triangle-geometry';

const FORESHORTEN_COMPENSATION = 1 / Math.cos(ISO_PITCH_RAD);

/**
 * Renderizado híbrido HD-2D de objetos (`PlacedObject`):
 * - `structure`: modelos 3D con texturas Soft Pixel Art firmemente anclados al suelo
 *   que respetan su rotación real (0°/90°/180°/270°) y proyectan sombras al girar con Q/E.
 * - `billboard`: sprites Soft Pixel Art orgánicos (árboles, arbustos, juncos, cultivos)
 *   anclados en base-centro que acompañan suavemente la rotación horizontal de cámara.
 * - `tile`: elementos planos sobre tierra o sobre el espejo de agua (ej. nenúfares).
 */
export class PropsRenderLayer {
  public readonly group = new THREE.Group();

  private readonly textureCache: EditorTextureCache;
  private readonly pixelPalette: PixelMaterialPalette;
  private readonly objectsGroup = new THREE.Group();
  private readonly structuresGroup = new THREE.Group();
  private readonly cursorGroup = new THREE.Group();

  private readonly uprightGeometry: THREE.PlaneGeometry;
  private readonly flatGeometry: THREE.PlaneGeometry;
  private readonly shadowGeometry: THREE.CircleGeometry;
  private readonly shadowMaterial: THREE.MeshBasicMaterial;

  private readonly cursorFillMaterial: THREE.MeshBasicMaterial;
  private readonly cursorBorderMaterial: THREE.LineBasicMaterial;
  private readonly cursorFillMesh: THREE.Mesh;
  private readonly cursorBorderLine: THREE.LineLoop;
  private readonly triCursorGroup = new THREE.Group();
  private readonly triCursorMeshes: Record<TileSplitCorner, THREE.Group>;

  private readonly materialByAsset = new Map<string, THREE.MeshBasicMaterial>();
  private readonly facingMeshes: THREE.Mesh[] = [];
  private currentCameraYaw = Math.PI / 4;

  constructor(textureCache: EditorTextureCache, pixelPalette: PixelMaterialPalette) {
    this.textureCache = textureCache;
    this.pixelPalette = pixelPalette;

    this.uprightGeometry = new THREE.PlaneGeometry(1, 1);
    this.uprightGeometry.translate(0, 0.5, 0);

    this.flatGeometry = new THREE.PlaneGeometry(1, 1);
    this.flatGeometry.rotateX(-Math.PI / 2);

    this.shadowGeometry = new THREE.CircleGeometry(0.5, 16);
    this.shadowGeometry.rotateX(-Math.PI / 2);
    this.shadowMaterial = new THREE.MeshBasicMaterial({
      color: 0x261915,
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    });

    this.cursorFillMaterial = new THREE.MeshBasicMaterial({
      color: 0xffd88a,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    this.cursorFillMesh = new THREE.Mesh(this.flatGeometry, this.cursorFillMaterial);
    this.cursorFillMesh.position.y = 0.028;

    const borderPoints = [
      new THREE.Vector3(-0.5, 0.032, -0.5),
      new THREE.Vector3(0.5, 0.032, -0.5),
      new THREE.Vector3(0.5, 0.032, 0.5),
      new THREE.Vector3(-0.5, 0.032, 0.5),
    ];
    const cursorBorderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints);
    this.cursorBorderMaterial = new THREE.LineBasicMaterial({
      color: 0xffe6a6,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    this.cursorBorderLine = new THREE.LineLoop(cursorBorderGeo, this.cursorBorderMaterial);

    this.cursorGroup.add(this.cursorFillMesh);
    this.cursorGroup.add(this.cursorBorderLine);
    this.cursorGroup.visible = false;

    this.triCursorMeshes = {
      nw: this.createTriangleCursorNode('nw'),
      ne: this.createTriangleCursorNode('ne'),
      sw: this.createTriangleCursorNode('sw'),
      se: this.createTriangleCursorNode('se'),
    };
    for (const node of Object.values(this.triCursorMeshes)) {
      node.visible = false;
      this.triCursorGroup.add(node);
    }
    this.triCursorGroup.visible = false;

    this.group.add(this.structuresGroup);
    this.group.add(this.objectsGroup);
    this.group.add(this.cursorGroup);
    this.group.add(this.triCursorGroup);
  }

  public rebuild(map: MapDocument): void {
    this.clearStructures();
    this.objectsGroup.clear();
    this.facingMeshes.length = 0;

    for (const placed of map.objects) {
      const asset = getAssetById(placed.assetId);
      if (!asset) continue;

      const span = getRotatedFootprint(placed.footprint, placed.rotation);
      const center = footprintCenterToWorld(placed.x, placed.y, span.width, span.height);
      const rotRad = -(placed.rotation * Math.PI) / 180;

      // 1. Estructuras, plantas bajas y props rígidos: geometría 3D real anclada al piso
      if (asset.renderStyle === 'structure') {
        const model = buildStructureModel(asset.id, this.pixelPalette);
        if (model) {
          const terrainId = getTerrainAt(map, placed.x, placed.y);
          const sitsOnWater = asset.id === 'plant-reeds' || asset.id === 'plant-lilypad';
          const groundY = sitsOnWater && isWaterTerrainId(terrainId) ? WATER_SURFACE_Y : 0;
          model.position.set(center.x, groundY, center.z);

          // Variación orgánica sutil de giro para plantas y arbustos cuando no tienen ángulo forzado
          const isOrganicPlant = asset.category === 'plantas' || asset.id === 'farm-sprouts';
          const organicTwist =
            isOrganicPlant && placed.rotation === 0
              ? ((Math.sin(placed.x * 12.9898 + placed.y * 78.233) * 43758.5453) % 1) * Math.PI * 2
              : 0;
          model.rotation.y = rotRad + organicTwist;

          // Si una cerca se coloca en diagonal (45°/135°/225°/315°), extiende su largo √2 para unir esquinas
          if (
            (asset.id === 'struct-fence-wood' || asset.id === 'struct-fence-broken') &&
            placed.rotation % 90 === 45
          ) {
            model.scale.set(Math.SQRT2, 1, 1);
          }
          this.structuresGroup.add(model);
          continue;
        }
      }

      const material = this.getOrCreateSpriteMaterial(asset);

      // 2. Props planos (ej. nenúfares flotando sobre el espejo de agua)
      if (asset.renderStyle === 'tile') {
        const terrainId = getTerrainAt(map, placed.x, placed.y);
        const surfaceY = isWaterTerrainId(terrainId) ? WATER_SURFACE_Y + 0.015 : 0.022;
        const flatMesh = new THREE.Mesh(this.flatGeometry, material);
        flatMesh.position.set(center.x, surfaceY, center.z);
        flatMesh.scale.set(span.width * 0.94, 1, span.height * 0.94);
        flatMesh.rotation.y = rotRad;
        this.objectsGroup.add(flatMesh);
        continue;
      }

      // 3. Árboles y vegetación orgánica: billboards Soft Pixel Art
      const visualSize = this.computeBillboardSize(asset, span);
      const terrainId = getTerrainAt(map, placed.x, placed.y);
      const baseY = isWaterTerrainId(terrainId) ? WATER_SURFACE_Y : 0;

      const shadowMesh = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
      shadowMesh.position.set(center.x, baseY + 0.012, center.z);
      shadowMesh.scale.set(span.width * 0.84, 1, span.height * 0.72);
      this.objectsGroup.add(shadowMesh);

      const spriteMesh = new THREE.Mesh(this.uprightGeometry, material);
      spriteMesh.position.set(center.x, baseY + 0.014, center.z);
      spriteMesh.scale.set(visualSize.width, visualSize.height, 1);
      spriteMesh.rotation.y = this.currentCameraYaw;

      this.objectsGroup.add(spriteMesh);
      this.facingMeshes.push(spriteMesh);
    }
  }

  public updateCameraYaw(yawRad: number): void {
    this.currentCameraYaw = yawRad;
    for (let i = 0; i < this.facingMeshes.length; i += 1) {
      this.facingMeshes[i].rotation.y = yawRad;
    }
  }

  public setHoverTile(
    tile: TileCoord | null,
    footprint: TileFootprint = { width: 1, height: 1 },
    valid = true
  ): void {
    this.triCursorGroup.visible = false;
    if (!tile) {
      this.cursorGroup.visible = false;
      return;
    }

    const center = footprintCenterToWorld(tile.x, tile.y, footprint.width, footprint.height);
    this.cursorGroup.position.set(center.x, 0, center.z);
    this.cursorGroup.scale.set(footprint.width, 1, footprint.height);

    const fillHex = valid ? 0xffd88a : 0xe06856;
    const borderHex = valid ? 0xfff0c2 : 0xff9e8f;
    this.cursorFillMaterial.color.setHex(fillHex);
    this.cursorBorderMaterial.color.setHex(borderHex);
    this.cursorGroup.visible = true;
  }

  public setHoverTriangle(
    tile: TileCoord | null,
    corner: TileSplitCorner = 'nw',
    valid = true
  ): void {
    this.cursorGroup.visible = false;
    if (!tile) {
      this.triCursorGroup.visible = false;
      return;
    }

    const fillHex = valid ? 0xffd88a : 0xe06856;
    const borderHex = valid ? 0xfff0c2 : 0xff9e8f;
    this.cursorFillMaterial.color.setHex(fillHex);
    this.cursorBorderMaterial.color.setHex(borderHex);

    this.triCursorGroup.position.set(tile.x + 0.5, 0, tile.y + 0.5);
    for (const [key, node] of Object.entries(this.triCursorMeshes)) {
      node.visible = key === corner;
    }
    this.triCursorGroup.visible = true;
  }

  public dispose(): void {
    this.clearStructures();
    this.objectsGroup.clear();
    this.facingMeshes.length = 0;

    for (const mat of this.materialByAsset.values()) {
      mat.dispose();
    }
    this.materialByAsset.clear();

    for (const node of Object.values(this.triCursorMeshes)) {
      node.traverse((child) => {
        if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
          child.geometry.dispose();
        }
      });
    }

    this.uprightGeometry.dispose();
    this.flatGeometry.dispose();
    this.shadowGeometry.dispose();
    this.shadowMaterial.dispose();
    this.cursorFillMaterial.dispose();
    this.cursorBorderMaterial.dispose();
    this.cursorBorderLine.geometry.dispose();
  }

  private createTriangleCursorNode(corner: TileSplitCorner): THREE.Group {
    const group = new THREE.Group();
    const fillGeo = createWaterTrianglePlaneGeometry(corner);
    const fillMesh = new THREE.Mesh(fillGeo, this.cursorFillMaterial);
    fillMesh.position.y = 0.03;
    group.add(fillMesh);

    const verts = CORNER_TRIANGLES_LOCAL[corner];
    const borderPoints = verts.map(([vx, vz]) => new THREE.Vector3(vx - 0.5, 0.034, vz - 0.5));
    const borderGeo = new THREE.BufferGeometry().setFromPoints(borderPoints);
    const borderLoop = new THREE.LineLoop(borderGeo, this.cursorBorderMaterial);
    group.add(borderLoop);
    return group;
  }

  private clearStructures(): void {
    for (const child of this.structuresGroup.children) {
      disposeObject3DGeometries(child);
    }
    this.structuresGroup.clear();
  }

  private computeBillboardSize(
    asset: AssetDefinition,
    span: TileFootprint
  ): { width: number; height: number } {
    const maxSpan = Math.max(span.width, span.height);
    const baseHeight = (asset.heightTiles ?? 1.1) * FORESHORTEN_COMPENSATION;
    const size = Math.max(baseHeight * 0.96, maxSpan * 0.95);
    return { width: size, height: size };
  }

  private getOrCreateSpriteMaterial(asset: AssetDefinition): THREE.MeshBasicMaterial {
    const cached = this.materialByAsset.get(asset.id);
    if (cached) return cached;

    const texture = asset.spriteUrl ? this.textureCache.getTexture(asset.spriteUrl) : undefined;
    const material = new THREE.MeshBasicMaterial({
      map: texture ?? null,
      color: texture ? 0xffffff : new THREE.Color(asset.colorHint),
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    });

    this.materialByAsset.set(asset.id, material);
    return material;
  }
}
