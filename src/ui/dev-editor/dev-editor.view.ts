import { getAssetById } from '../../assets/library';
import {
  createStarterValleyMap,
  findObjectAt,
  getDiagonalTileAt,
  getTerrainAt,
  type MapDocument,
  type TileSplitCorner,
} from '../../core/map-editor';
import { MapEditorViewport, type CameraSnapshot, type TileCornerHit } from '../../scenes/editor';

const CORNER_BADGES: Record<TileSplitCorner, string> = {
  nw: '◤ NW',
  ne: '◥ NE',
  sw: '◣ SW',
  se: '◢ SE',
};

export interface DevEditorViewOptions {
  root: HTMLElement;
  onExit: () => void;
  initialMap?: MapDocument;
}

/**
 * Interfaz del Modo Desarrollador (Fase 3 · Visor HD-2D Isométrico).
 * Gestiona la barra superior de cámara, la barra inferior de coordenadas/estado
 * y el ciclo de vida limpio del `MapEditorViewport` en Three.js.
 */
export class DevEditorView {
  private readonly root: HTMLElement;
  private readonly map: MapDocument;
  private readonly viewport: MapEditorViewport;

  private readonly coordXyEl: HTMLElement;
  private readonly coordDetailEl: HTMLElement;
  private readonly cameraStatEl: HTMLElement;
  private readonly gridBtn: HTMLButtonElement;
  private readonly triangleBtn: HTMLButtonElement;

  constructor(options: DevEditorViewOptions) {
    this.root = options.root;
    this.map = options.initialMap ?? createStarterValleyMap();

    this.root.innerHTML = this.renderTemplate();

    const viewportHost = this.requireElement<HTMLElement>('[data-dev-viewport]');
    this.coordXyEl = this.requireElement<HTMLElement>('[data-dev-coord-xy]');
    this.coordDetailEl = this.requireElement<HTMLElement>('[data-dev-coord-detail]');
    this.cameraStatEl = this.requireElement<HTMLElement>('[data-dev-camera-stat]');
    this.gridBtn = this.requireElement<HTMLButtonElement>('[data-dev-action="toggle-grid"]');
    this.triangleBtn = this.requireElement<HTMLButtonElement>(
      '[data-dev-action="toggle-triangles"]'
    );

    this.viewport = new MapEditorViewport({
      container: viewportHost,
      map: this.map,
      onHoverCorner: (hit) => this.updateHoverReadout(hit),
      onCameraChange: (snapshot) => this.updateCameraReadout(snapshot),
      onGridToggle: (visible) => this.syncGridButton(visible),
      onTriangleModeToggle: (enabled) => this.syncTriangleButton(enabled),
    });

    this.syncGridButton(this.viewport.isGridVisible());
    this.syncTriangleButton(this.viewport.isTriangleMode());
    this.bindToolbarActions(options.onExit);
  }

  public dispose(): void {
    this.viewport.dispose();
    this.root.innerHTML = '';
  }

  private renderTemplate(): string {
    const objectCount = this.map.objects.length;
    return `
      <div class="dev-viewport-host" data-dev-viewport></div>

      <header class="dev-topbar" aria-label="Barra del Modo Desarrollador">
        <div class="dev-topbar-group">
          <button
            type="button"
            class="dev-hud-btn dev-hud-btn-back"
            data-dev-action="exit"
            title="Volver al menú principal de Kymos"
          >
            <span aria-hidden="true">←</span>
            <span>Menú</span>
          </button>

          <div class="dev-hud-pill dev-map-badge">
            <span class="dev-map-name">${this.escapeHtml(this.map.name)}</span>
            <span class="dev-map-meta">${this.map.width}×${this.map.height} tiles · ${objectCount} objetos</span>
          </div>
        </div>

        <div class="dev-topbar-group" role="toolbar" aria-label="Controles de cámara HD-2D">
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="rotate-left"
            title="Rotar cámara a la izquierda (Q)"
          >
            <span aria-hidden="true">⟲</span>
            <span>Q</span>
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="rotate-right"
            title="Rotar cámara a la derecha (E)"
          >
            <span>E</span>
            <span aria-hidden="true">⟳</span>
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="zoom-out"
            title="Alejar zoom (-)"
            aria-label="Alejar zoom"
          >
            −
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="zoom-in"
            title="Acercar zoom (+)"
            aria-label="Acercar zoom"
          >
            +
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="reset-camera"
            title="Centrar cámara y restablecer vista (C)"
          >
            <span aria-hidden="true">⌖</span>
            <span>Centrar</span>
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="toggle-grid"
            title="Mostrar u ocultar grilla (G)"
          >
            <span aria-hidden="true">#</span>
            <span>Grilla</span>
          </button>
          <button
            type="button"
            class="dev-hud-btn"
            data-dev-action="toggle-triangles"
            title="Alternar subdivisión diagonal en triángulos (T)"
          >
            <span aria-hidden="true">◢</span>
            <span>Triángulos</span>
          </button>
        </div>
      </header>

      <footer class="dev-statusbar" aria-label="Estado del mapa y cámara">
        <div class="dev-status-group">
          <div class="dev-hud-pill dev-coord-pill">
            <span class="dev-coord-xy" data-dev-coord-xy>Tile —</span>
            <span class="dev-coord-detail" data-dev-coord-detail>Mueve el cursor sobre el mapa</span>
          </div>
          <div class="dev-hud-pill dev-hud-pill-muted" data-dev-camera-stat>
            Ángulo 45° · Zoom 100%
          </div>
        </div>

        <div class="dev-hud-pill dev-hud-pill-muted dev-controls-hint">
          <span>
            <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mover ·
            <kbd>Q</kbd>/<kbd>E</kbd> rotar ·
            <strong>Rueda</strong> zoom ·
            <kbd>G</kbd> grilla ·
            <kbd>T</kbd> triángulos
          </span>
        </div>
      </footer>
    `;
  }

  private bindToolbarActions(onExit: () => void): void {
    const buttons = this.root.querySelectorAll<HTMLButtonElement>('[data-dev-action]');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.devAction;
        if (action === 'exit') {
          onExit();
        } else if (action === 'rotate-left') {
          this.viewport.rotateCamera(-45);
        } else if (action === 'rotate-right') {
          this.viewport.rotateCamera(45);
        } else if (action === 'zoom-in') {
          this.viewport.zoomCamera(0.84);
        } else if (action === 'zoom-out') {
          this.viewport.zoomCamera(1.18);
        } else if (action === 'reset-camera') {
          this.viewport.resetCamera();
        } else if (action === 'toggle-grid') {
          this.viewport.toggleGrid();
        } else if (action === 'toggle-triangles') {
          this.viewport.toggleTriangleMode();
        }
      });
    });
  }

  private updateHoverReadout(hit: TileCornerHit | null): void {
    if (!hit) {
      this.coordXyEl.textContent = 'Tile —';
      this.coordDetailEl.textContent = 'Fuera de los límites del mapa';
      return;
    }

    const cornerLabel = this.viewport.isTriangleMode() ? ` ${CORNER_BADGES[hit.corner]}` : '';
    this.coordXyEl.textContent = `(${hit.x}, ${hit.y})${cornerLabel}`;

    const terrainId = getTerrainAt(this.map, hit.x, hit.y);
    const terrainName = terrainId ? (getAssetById(terrainId)?.name ?? terrainId) : 'Sin terreno';
    const diagonal = getDiagonalTileAt(this.map, hit.x, hit.y);
    const terrainLabel = diagonal
      ? `${terrainName} / ${getAssetById(diagonal.terrainId)?.name ?? diagonal.terrainId}`
      : terrainName;

    const obj = findObjectAt(this.map, hit.x, hit.y);
    if (obj) {
      const objName = getAssetById(obj.assetId)?.name ?? obj.assetId;
      this.coordDetailEl.textContent = `${terrainLabel} · ${objName}`;
    } else {
      this.coordDetailEl.textContent = terrainLabel;
    }
  }

  private updateCameraReadout(snapshot: CameraSnapshot): void {
    this.cameraStatEl.textContent = `Ángulo ${snapshot.yawDeg}° · Zoom ${snapshot.zoomPercent}%`;
  }

  private syncGridButton(visible: boolean): void {
    this.gridBtn.classList.toggle('is-active', visible);
    this.gridBtn.setAttribute('aria-pressed', String(visible));
  }

  private syncTriangleButton(enabled: boolean): void {
    this.triangleBtn.classList.toggle('is-active', enabled);
    this.triangleBtn.setAttribute('aria-pressed', String(enabled));
  }

  private requireElement<T extends HTMLElement>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) {
      throw new Error(`Elemento requerido no encontrado en DevEditorView: ${selector}`);
    }
    return el;
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
