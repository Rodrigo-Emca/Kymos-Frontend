import * as THREE from 'three';
import {
  computeDirectionalSpritePose,
  type SpriteFacingState,
  type PlayerState,
} from '../../core/world';
import { DEFAULT_YAW_RAD, ISO_PITCH_RAD } from '../editor/camera-math';

const FORESHORTEN_COMPENSATION = 1 / Math.cos(ISO_PITCH_RAD);
const SHEET_COLS = 3;
const SHEET_ROWS = 3;

/**
 * Altura base del billboard del personaje (en tiles).
 * Con la compensación isométrica (1 / cos(35.26°)), el cuerpo ocupa ~1.18 tiles
 * y las astas alcanzan ~1.48 tiles, armonizando con cercas (0.8), cabaña (3.2) y árboles (2.4+).
 */
const DEFAULT_CHARACTER_SIZE_TILES = 1.56;
/** Compensa el margen inferior transparente de 10px/192px del spritesheet para apoyar los pies en la sombra. */
const GROUND_BASELINE_OFFSET_RATIO = 0.05;

export const DEFAULT_CHARACTER_SPRITESHEET_URL =
  './assets/characters/vulpes-cervus/spritesheet.png';

export interface PlayerCharacterMeshOptions {
  spriteSheetUrl?: string;
  sizeTiles?: number;
}

/**
 * Personaje jugable Soft Pixel Art / HD-2D en Billboard direccional (estilo Octopath Traveler /
 * Ragnarok Online): un plano 2D orientado dinámicamente hacia la cámara horizontal (`Q`/`E`) que
 * selecciona automáticamente Frente, Costado (espejado izquierda/derecha) o Espalda según el
 * ángulo relativo entre la dirección del personaje y la cámara, animando reposo, caminata y carrera.
 */
export class PlayerCharacterMesh {
  public readonly group = new THREE.Group();

  private readonly billboardPivot = new THREE.Group();
  private readonly spriteMesh: THREE.Mesh;
  private readonly spriteMaterial: THREE.MeshBasicMaterial;
  private readonly shadowMesh: THREE.Mesh;
  private readonly textureLoader = new THREE.TextureLoader();

  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private spriteTexture: THREE.Texture | null = null;

  private readonly baseWidth: number;
  private readonly baseHeight: number;
  private readonly groundOffsetY: number;

  private currentCameraYaw = DEFAULT_YAW_RAD;
  private lastFacing: SpriteFacingState | undefined;
  private lastAppliedRow = -1;
  private lastAppliedCol = -1;
  private idleTime = 0;

  constructor(options: PlayerCharacterMeshOptions = {}) {
    const sizeTiles = options.sizeTiles ?? DEFAULT_CHARACTER_SIZE_TILES;
    this.baseWidth = sizeTiles * FORESHORTEN_COMPENSATION;
    this.baseHeight = sizeTiles * FORESHORTEN_COMPENSATION;
    this.groundOffsetY = -this.baseHeight * GROUND_BASELINE_OFFSET_RATIO;

    // Sombra suave de contacto pegada al suelo/puente
    const shadowGeo = new THREE.CircleGeometry(0.4, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x1b1114,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    });
    this.ownedGeometries.push(shadowGeo);
    this.ownedMaterials.push(shadowMat);
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    this.shadowMesh.position.y = 0.025;
    this.group.add(this.shadowMesh);

    // Plano anclado en base-centro (y = 0 en los pies)
    const planeGeo = new THREE.PlaneGeometry(1, 1);
    planeGeo.translate(0, 0.5, 0);
    this.ownedGeometries.push(planeGeo);

    this.spriteMaterial = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    });
    this.ownedMaterials.push(this.spriteMaterial);

    this.spriteMesh = new THREE.Mesh(planeGeo, this.spriteMaterial);
    this.spriteMesh.scale.set(this.baseWidth, this.baseHeight, 1);
    this.spriteMesh.position.y = this.groundOffsetY;
    this.spriteMesh.renderOrder = 2;

    this.billboardPivot.add(this.spriteMesh);
    this.group.add(this.billboardPivot);

    this.setSpriteSheet(options.spriteSheetUrl ?? DEFAULT_CHARACTER_SPRITESHEET_URL);
  }

  /**
   * Carga un spritesheet 3×3 (Fila 0: Frente, Fila 1: Costado derecho, Fila 2: Espalda;
   * Col 0: Reposo, Col 1: Paso A, Col 2: Paso B) con filtrado nítido Soft Pixel Art.
   */
  public setSpriteSheet(url: string): void {
    const prevTex = this.spriteTexture;
    const texture = this.textureLoader.load(url, (loaded) => {
      loaded.needsUpdate = true;
    });

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1 / SHEET_COLS, 1 / SHEET_ROWS);
    texture.offset.set(0, (SHEET_ROWS - 1) / SHEET_ROWS);

    this.spriteTexture = texture;
    this.spriteMaterial.map = texture;
    this.spriteMaterial.needsUpdate = true;
    this.lastAppliedRow = -1;
    this.lastAppliedCol = -1;

    if (prevTex) {
      prevTex.dispose();
    }
  }

  /**
   * Sincroniza la orientación del billboard y su frame direccional cuando la cámara rota (`Q`/`E`),
   * incluso si el personaje está quieto en reposo.
   */
  public updateCameraYaw(cameraYawRad: number, state: PlayerState): void {
    this.currentCameraYaw = cameraYawRad;
    this.billboardPivot.rotation.y = cameraYawRad;
    this.applyDirectionalPose(state);
  }

  public syncFromState(
    state: PlayerState,
    dtSec: number,
    cameraYawRad = this.currentCameraYaw
  ): void {
    this.idleTime += dtSec;
    this.currentCameraYaw = cameraYawRad;

    this.group.position.set(state.x, state.y, state.z);
    this.billboardPivot.rotation.y = cameraYawRad;

    const pose = this.applyDirectionalPose(state);
    const signX = pose.flipX ? -1 : 1;

    if (state.isMoving) {
      const bounce = Math.abs(Math.sin(state.walkCycle)) * (state.isSprinting ? 0.08 : 0.04);
      const squash = Math.sin(state.walkCycle * 2) * (state.isSprinting ? 0.025 : 0.012);
      // Inclinación sutil hacia adelante SOLO en perfil lateral; de frente y de espaldas el torso
      // permanece erguido (sin contoneo lateral artificial).
      const sideLean =
        pose.row === 'side'
          ? (pose.flipX ? 1 : -1) * (state.isSprinting ? 0.055 : 0.022)
          : 0;
      const tiltSettle = Math.min(1, dtSec * 16);

      this.spriteMesh.position.y = this.groundOffsetY + bounce;
      this.spriteMesh.scale.set(
        signX * this.baseWidth * (1 - squash * 0.4),
        this.baseHeight * (1 + squash),
        1
      );
      this.spriteMesh.rotation.z += (sideLean - this.spriteMesh.rotation.z) * tiltSettle;
      this.shadowMesh.scale.setScalar(1 - bounce * 1.15);
    } else {
      const breathe = Math.sin(this.idleTime * 2.6);
      const settle = Math.min(1, dtSec * 14);
      this.spriteMesh.position.y = this.groundOffsetY;
      this.spriteMesh.scale.set(
        signX * this.baseWidth * (1 - breathe * 0.008),
        this.baseHeight * (1 + breathe * 0.014),
        1
      );
      this.spriteMesh.rotation.z *= 1 - settle;
      this.shadowMesh.scale.setScalar(1);
    }
  }

  public dispose(): void {
    if (this.spriteTexture) {
      this.spriteTexture.dispose();
      this.spriteTexture = null;
    }
    for (const geo of this.ownedGeometries) {
      geo.dispose();
    }
    this.ownedGeometries.length = 0;
    for (const mat of this.ownedMaterials) {
      mat.dispose();
    }
    this.ownedMaterials.length = 0;
  }

  private applyDirectionalPose(state: PlayerState): { row: string; flipX: boolean } {
    const pose = computeDirectionalSpritePose(
      state.facingRad,
      this.currentCameraYaw,
      state.isMoving,
      state.walkCycle,
      this.lastFacing
    );
    this.lastFacing = { row: pose.row, flipX: pose.flipX };

    if (
      this.spriteTexture &&
      (pose.rowIndex !== this.lastAppliedRow || pose.colIndex !== this.lastAppliedCol)
    ) {
      this.spriteTexture.offset.set(
        pose.colIndex / SHEET_COLS,
        (SHEET_ROWS - 1 - pose.rowIndex) / SHEET_ROWS
      );
      this.lastAppliedRow = pose.rowIndex;
      this.lastAppliedCol = pose.colIndex;
    }

    const signX = pose.flipX ? -1 : 1;
    if (Math.sign(this.spriteMesh.scale.x) !== signX) {
      this.spriteMesh.scale.x = signX * Math.abs(this.spriteMesh.scale.x);
    }

    return pose;
  }
}
