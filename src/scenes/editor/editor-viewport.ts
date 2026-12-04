import * as THREE from 'three';
import { isInBounds, type MapDocument, type TileCoord } from '../../core/map-editor';
import { IsometricCameraController, type CameraSnapshot } from './camera';
import type { TileCornerHit } from './camera-math';
import { PixelMaterialPalette } from './pixel-textures';
import { PropsRenderLayer } from './props-layer';
import { TerrainMeshLayer } from './terrain-mesh';
import { EditorTextureCache } from './texture-cache';

export interface MapEditorViewportOptions {
  container: HTMLElement;
  map: MapDocument;
  onHoverTile?: (tile: TileCoord | null) => void;
  onHoverCorner?: (hit: TileCornerHit | null) => void;
  onCameraChange?: (snapshot: CameraSnapshot) => void;
  onGridToggle?: (visible: boolean) => void;
  onTriangleModeToggle?: (enabled: boolean) => void;
  onTileClick?: (tile: TileCoord) => void;
}

const SUN_OFFSET = new THREE.Vector3(24, 34, 18);

/**
 * Orquestador del visor HD-2D Isométrico en Three.js para el Modo Desarrollador.
 * Combina terrenos instanciados con desnivel de agua, estructuras 3D texturizadas
 * en Soft Pixel Art con sombras suaves de atardecer y árboles/plantas billboard.
 */
export class MapEditorViewport {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly sunLight: THREE.DirectionalLight;
  private readonly textureCache: EditorTextureCache;
  private readonly pixelPalette: PixelMaterialPalette;
  private readonly cameraController: IsometricCameraController;
  private readonly terrainLayer: TerrainMeshLayer;
  private readonly propsLayer: PropsRenderLayer;
  private readonly resizeObserver: ResizeObserver;

  private readonly onHoverTile?: (tile: TileCoord | null) => void;
  private readonly onHoverCorner?: (hit: TileCornerHit | null) => void;
  private readonly onGridToggle?: (visible: boolean) => void;
  private readonly onTriangleModeToggle?: (enabled: boolean) => void;
  private readonly onTileClick?: (tile: TileCoord) => void;

  private map: MapDocument;
  private rafId: number | null = null;
  private lastTimestamp = 0;
  private lastHoveredKey = '';
  private lastHoveredHit: TileCornerHit | null = null;
  private triangleMode = true;
  private pointerDownPos: { x: number; y: number } | null = null;
  private disposed = false;

  constructor(options: MapEditorViewportOptions) {
    this.container = options.container;
    this.map = options.map;
    this.onHoverTile = options.onHoverTile;
    this.onHoverCorner = options.onHoverCorner;
    this.onGridToggle = options.onGridToggle;
    this.onTriangleModeToggle = options.onTriangleModeToggle;
    this.onTileClick = options.onTileClick;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = 'dev-editor-canvas';
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x2f2538);

    // Iluminación cálida "Valle al Atardecer" con sombras reales para estructuras 3D
    const hemiLight = new THREE.HemisphereLight(0xffe9c8, 0x675472, 0.86);
    this.scene.add(hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffd79e, 0.62);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 110;
    const shadowExtent = 32;
    this.sunLight.shadow.camera.left = -shadowExtent;
    this.sunLight.shadow.camera.right = shadowExtent;
    this.sunLight.shadow.camera.top = shadowExtent;
    this.sunLight.shadow.camera.bottom = -shadowExtent;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.025;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    this.textureCache = new EditorTextureCache(this.renderer.capabilities.getMaxAnisotropy());
    this.pixelPalette = new PixelMaterialPalette();
    this.terrainLayer = new TerrainMeshLayer(this.textureCache, this.pixelPalette);
    this.propsLayer = new PropsRenderLayer(this.textureCache, this.pixelPalette);

    this.scene.add(this.terrainLayer.group);
    this.scene.add(this.propsLayer.group);

    this.cameraController = new IsometricCameraController({
      domElement: this.renderer.domElement,
      mapWidth: this.map.width,
      mapHeight: this.map.height,
      allowLeftDragPan: true,
      onCameraChange: options.onCameraChange,
    });

    this.terrainLayer.rebuild(this.map);
    this.propsLayer.rebuild(this.map);
    this.propsLayer.updateCameraYaw(this.cameraController.getYawRad());
    this.syncSunShadowFocus();

    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.container);

    this.bindEvents();
    options.onCameraChange?.(this.cameraController.getSnapshot());
    this.startLoop();
  }

  public setMap(map: MapDocument, recenter = true): void {
    this.map = map;
    this.cameraController.setMapBounds(map.width, map.height, recenter);
    this.terrainLayer.rebuild(map);
    this.propsLayer.rebuild(map);
    this.propsLayer.updateCameraYaw(this.cameraController.getYawRad());
    this.propsLayer.setHoverTile(null);
    this.lastHoveredKey = '';
    this.syncSunShadowFocus();
  }

  public refreshTerrain(): void {
    this.terrainLayer.rebuild(this.map);
  }

  public refreshObjects(): void {
    this.propsLayer.rebuild(this.map);
    this.propsLayer.updateCameraYaw(this.cameraController.getYawRad());
  }

  public setLeftDragPan(enabled: boolean): void {
    this.cameraController.setAllowLeftDragPan(enabled);
  }

  public rotateCamera(deltaDeg: number): void {
    this.cameraController.rotateByDegrees(deltaDeg);
  }

  public zoomCamera(factor: number): void {
    this.cameraController.zoomByFactor(factor);
  }

  public resetCamera(): void {
    this.cameraController.resetView();
  }

  public toggleGrid(): boolean {
    const next = !this.terrainLayer.isGridVisible();
    this.terrainLayer.setGridVisible(next);
    this.onGridToggle?.(next);
    return next;
  }

  public isGridVisible(): boolean {
    return this.terrainLayer.isGridVisible();
  }

  public toggleTriangleMode(): boolean {
    this.triangleMode = !this.triangleMode;
    this.terrainLayer.setTriangleGridVisible(this.triangleMode);
    if (this.lastHoveredHit) {
      if (this.triangleMode) {
        this.propsLayer.setHoverTriangle(this.lastHoveredHit, this.lastHoveredHit.corner);
      } else {
        this.propsLayer.setHoverTile(this.lastHoveredHit);
      }
    }
    this.onTriangleModeToggle?.(this.triangleMode);
    return this.triangleMode;
  }

  public isTriangleMode(): boolean {
    return this.triangleMode;
  }

  public getCameraSnapshot(): CameraSnapshot {
    return this.cameraController.getSnapshot();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }

    this.unbindEvents();
    this.resizeObserver.disconnect();
    this.cameraController.dispose();
    this.terrainLayer.dispose();
    this.propsLayer.dispose();
    this.pixelPalette.dispose();
    this.textureCache.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private syncSunShadowFocus(): void {
    const snap = this.cameraController.getSnapshot();
    const focusX = Math.round(snap.targetX);
    const focusZ = Math.round(snap.targetZ);
    this.sunLight.target.position.set(focusX, 0, focusZ);
    this.sunLight.position.set(focusX + SUN_OFFSET.x, SUN_OFFSET.y, focusZ + SUN_OFFSET.z);
    this.sunLight.target.updateMatrixWorld();
  }

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(width, height, false);
    this.cameraController.resize(width, height);
  }

  private startLoop(): void {
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  private readonly tick = (timestamp: number): void => {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (timestamp - this.lastTimestamp) / 1000));
    this.lastTimestamp = timestamp;

    const moved = this.cameraController.update(dt);
    if (moved) {
      this.syncSunShadowFocus();
    }
    this.propsLayer.updateCameraYaw(this.cameraController.getYawRad());
    this.renderer.render(this.scene, this.cameraController.camera);

    this.rafId = requestAnimationFrame(this.tick);
  };

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMove);
    dom.addEventListener('pointerleave', this.handlePointerLeave);
    dom.addEventListener('pointerdown', this.handlePointerDown);
    dom.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  private unbindEvents(): void {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMove);
    dom.removeEventListener('pointerleave', this.handlePointerLeave);
    dom.removeEventListener('pointerdown', this.handlePointerDown);
    dom.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('keydown', this.handleKeyDown);
  }

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const hit = this.cameraController.screenToTileHit(event.clientX, event.clientY);
    if (hit && isInBounds(this.map, hit.x, hit.y)) {
      const key = this.triangleMode ? `${hit.x},${hit.y}:${hit.corner}` : `${hit.x},${hit.y}`;
      if (key !== this.lastHoveredKey) {
        this.lastHoveredKey = key;
        this.lastHoveredHit = hit;
        if (this.triangleMode) {
          this.propsLayer.setHoverTriangle(hit, hit.corner);
        } else {
          this.propsLayer.setHoverTile(hit);
        }
        this.onHoverTile?.({ x: hit.x, y: hit.y });
        this.onHoverCorner?.(hit);
      }
    } else if (this.lastHoveredKey !== '') {
      this.lastHoveredKey = '';
      this.lastHoveredHit = null;
      this.propsLayer.setHoverTile(null);
      this.onHoverTile?.(null);
      this.onHoverCorner?.(null);
    }
  };

  private readonly handlePointerLeave = (): void => {
    if (this.lastHoveredKey !== '') {
      this.lastHoveredKey = '';
      this.lastHoveredHit = null;
      this.propsLayer.setHoverTile(null);
      this.onHoverTile?.(null);
      this.onHoverCorner?.(null);
    }
  };

  private readonly handlePointerDown = (event: PointerEvent): void => {
    if (event.button === 0) {
      this.pointerDownPos = { x: event.clientX, y: event.clientY };
    }
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (event.button !== 0 || !this.pointerDownPos) return;
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    this.pointerDownPos = null;
    if (dist > 6) return;

    const tile = this.cameraController.screenToTile(event.clientX, event.clientY);
    if (tile && isInBounds(this.map, tile.x, tile.y)) {
      this.onTileClick?.(tile);
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.target instanceof HTMLElement) {
      const tag = event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    }

    if (event.code === 'KeyG' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.toggleGrid();
    } else if (event.code === 'KeyT' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.toggleTriangleMode();
    }
  };
}
