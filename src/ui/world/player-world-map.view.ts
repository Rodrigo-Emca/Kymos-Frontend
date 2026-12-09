import '../../styles/player-world-map.css';
import { getBackendApiBaseUrl } from '../../core/api-config';
import {
  computeRegionsBounds,
  computeTravelQuote,
  createInitialDiscoveryState,
  discoverSettlement,
  formatAreaKm2,
  formatDistanceKm,
  getPlayableRegions,
  getSettlementVisibility,
  mentionSettlement,
  type NormalizedBounds,
  type PlayerWorldDiscoveryState,
  type WorldAtlasDocument,
  type WorldSettlement,
} from '../../core/world-atlas';

const DISCOVERY_STORAGE_KEY = 'kymos.player.world-discovery.v1';

export interface PlayerWorldMapModalOptions {
  host: HTMLElement;
  playerId: string;
  onVisibilityChange?: (open: boolean) => void;
}

interface MapPin {
  el: HTMLElement;
  normX: number;
  normY: number;
  minZoom: number;
  alwaysShow: boolean;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadStoredDiscovery(atlas: WorldAtlasDocument): PlayerWorldDiscoveryState {
  try {
    const raw = window.localStorage.getItem(DISCOVERY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PlayerWorldDiscoveryState>;
      if (Array.isArray(parsed.discoveredSettlementIds) && Array.isArray(parsed.unlockedRegionIds)) {
        const fallback = createInitialDiscoveryState(atlas);
        return {
          currentSettlementId: parsed.currentSettlementId ?? fallback.currentSettlementId,
          unlockedRegionIds:
            parsed.unlockedRegionIds.length > 0 ? parsed.unlockedRegionIds : fallback.unlockedRegionIds,
          discoveredSettlementIds:
            parsed.discoveredSettlementIds.length > 0
              ? parsed.discoveredSettlementIds
              : fallback.discoveredSettlementIds,
          mentionedSettlementIds: Array.isArray(parsed.mentionedSettlementIds)
            ? parsed.mentionedSettlementIds
            : [],
        };
      }
    }
  } catch {
    // Fallback al estado inicial
  }
  return createInitialDiscoveryState(atlas);
}

function persistDiscoveryLocal(state: PlayerWorldDiscoveryState): void {
  try {
    window.localStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Almacenamiento no disponible
  }
}

/**
 * Modal de Mapa del Mundo para el jugador en partida:
 * - En Producción / Testing (y modo Vista Jugador): estilo Genshin Impact enfocado
 *   en las regiones habilitadas, con mapa oscurecido dejando ver contornos tierra/agua,
 *   áreas iluminadas al descubrirse y etiquetas `???` para lugares aún no descubiertos.
 * - En Desarrollo (`import.meta.env.DEV`): incluye toggle exclusivo para alternar entre
 *   «Mapa completo (Dev)» y «Versión actual (Vista Jugador)».
 */
export class PlayerWorldMapModal {
  private readonly host: HTMLElement;
  private readonly playerId: string;
  private readonly onVisibilityChange?: (open: boolean) => void;

  private atlas: WorldAtlasDocument | null = null;
  private discovery: PlayerWorldDiscoveryState | null = null;
  private openState = false;
  // En DEV arranca en Vista Jugador para probar la experiencia real, pero permite alternar al mapa completo con 1 clic
  private devFullMapMode = false;
  private selectedSettlementId: string | null = null;

  private viewportEl: HTMLDivElement | null = null;
  private stageEl: HTMLDivElement | null = null;
  private pinsEl: HTMLDivElement | null = null;
  private zoomBadgeEl: HTMLSpanElement | null = null;
  private detailEl: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private mapWidth = 7668;
  private mapHeight = 5460;
  private scale = 0.25;
  private minScale = 0.15;
  private readonly maxScale = 1.5;
  private offsetX = 0;
  private offsetY = 0;
  private activeBounds: NormalizedBounds = {
    minX: 0,
    maxX: 1,
    minY: 0,
    maxY: 1,
    centerX: 0.5,
    centerY: 0.5,
    width: 1,
    height: 1,
  };

  private isDragging = false;
  private dragMoved = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOriginX = 0;
  private dragOriginY = 0;
  private pins: MapPin[] = [];
  private disposed = false;

  constructor(options: PlayerWorldMapModalOptions) {
    this.host = options.host;
    this.playerId = options.playerId || 'local-traveler';
    this.onVisibilityChange = options.onVisibilityChange;
  }

  public isOpen(): boolean {
    return this.openState;
  }

  public async toggle(): Promise<void> {
    if (this.openState) {
      this.close();
    } else {
      await this.open();
    }
  }

  public async open(): Promise<void> {
    if (this.disposed || this.openState) return;
    this.openState = true;
    this.host.classList.remove('hidden');
    this.onVisibilityChange?.(true);

    if (!this.atlas) {
      this.host.innerHTML = `
        <div class="player-map-backdrop">
          <div class="player-map-shell">
            <div style="margin:auto;padding:24px;">Desplegando mapa del mundo...</div>
          </div>
        </div>
      `;
      this.atlas = await this.fetchAtlas();
      if (this.disposed || !this.openState) return;
      if (!this.atlas) {
        this.host.innerHTML = `
          <div class="player-map-backdrop">
            <div class="player-map-shell">
              <div style="margin:auto;padding:24px;text-align:center;">
                <p>No se pudo cargar el Atlas del Mundo en este momento.</p>
                <button type="button" class="player-map-action-btn" data-player-map-close>Cerrar</button>
              </div>
            </div>
          </div>
        `;
        this.host
          .querySelector('[data-player-map-close]')
          ?.addEventListener('click', () => this.close());
        return;
      }
      this.discovery = loadStoredDiscovery(this.atlas);
      this.selectedSettlementId = this.discovery.currentSettlementId;
    }

    this.mountModal();
  }

  public close(): void {
    if (!this.openState) return;
    this.openState = false;
    this.detachViewportListeners();
    this.host.classList.add('hidden');
    this.host.innerHTML = '';
    this.onVisibilityChange?.(false);
  }

  public dispose(): void {
    this.disposed = true;
    this.close();
  }

  private async fetchAtlas(): Promise<WorldAtlasDocument | null> {
    const apiBase = getBackendApiBaseUrl();
    const scope = import.meta.env.DEV ? 'dev' : 'playable';

    if (apiBase) {
      try {
        const res = await fetch(`${apiBase}/api/world?scope=${scope}`, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; atlas?: WorldAtlasDocument };
          if (data.ok && data.atlas) return data.atlas;
        }
      } catch {
        // Fallback estático
      }
    }

    try {
      const res = await fetch('./world/world-atlas.json', { cache: 'no-store' });
      if (!res.ok) return null;
      return (await res.json()) as WorldAtlasDocument;
    } catch {
      return null;
    }
  }

  private isFullDevMode(): boolean {
    return Boolean(import.meta.env.DEV && this.devFullMapMode);
  }

  private mountModal(): void {
    if (!this.atlas || !this.discovery) return;
    const atlas = this.atlas;
    const isFullDev = this.isFullDevMode();
    const playableRegions = getPlayableRegions(atlas);
    const activeRegionNames = playableRegions.map((r) => r.name).join(', ');

    this.mapWidth = atlas.world.imageWidth || 7668;
    this.mapHeight = atlas.world.imageHeight || 5460;

    this.activeBounds = isFullDev
      ? { minX: 0, maxX: 1, minY: 0, maxY: 1, centerX: 0.5, centerY: 0.5, width: 1, height: 1 }
      : computeRegionsBounds(atlas, this.discovery.unlockedRegionIds, 0.045);

    const biomasLayer = atlas.layers.find((l) => l.id === 'biomas')?.url ?? './world/layers/mundo-biomas.webp';
    const baseLayer = atlas.layers.find((l) => l.id === 'base')?.url ?? './world/layers/mundo-base.webp';

    const devToggleHtml = import.meta.env.DEV
      ? `
        <div class="player-map-dev-toggle" role="group" aria-label="Modo de vista de desarrollo">
          <button type="button" class="${!this.devFullMapMode ? 'is-active' : ''}" data-pmap-mode="player">
            🗺 Vista Jugador (Versión actual)
          </button>
          <button type="button" class="${this.devFullMapMode ? 'is-active' : ''}" data-pmap-mode="dev">
            🌍 Mapa completo (Dev)
          </button>
        </div>
      `
      : '';

    const stageMediaHtml = isFullDev
      ? `<img class="player-map-img" src="${escapeHtml(biomasLayer)}" alt="Mapa completo del mundo" draggable="false" />`
      : this.renderGenshinFogStage(baseLayer, biomasLayer);

    this.host.innerHTML = `
      <div class="player-map-backdrop" data-player-map-backdrop>
        <div class="player-map-shell" role="dialog" aria-modal="true" aria-label="Mapa del Mundo">
          <header class="player-map-header">
            <div class="player-map-title-block">
              <h2>🗺 ${escapeHtml(isFullDev ? atlas.world.name : activeRegionNames || atlas.world.name)}</h2>
              <span class="player-map-sub">
                ${
                  isFullDev
                    ? `Vista completa de desarrollo · ${Math.round(atlas.world.widthKm).toLocaleString('es-AR')} × ${Math.round(atlas.world.heightKm).toLocaleString('es-AR')} km · ${atlas.regions.length} regiones`
                    : `Región habilitada · Explora nuevas zonas para despejar la niebla`
                }
              </span>
            </div>
            <div class="player-map-header-controls">
              ${devToggleHtml}
              <button type="button" class="player-map-action-btn" data-player-map-close title="Cerrar mapa (M / Esc)">✕ Cerrar</button>
            </div>
          </header>

          <div class="player-map-body">
            <div class="player-map-viewport" data-pmap-viewport>
              <div class="player-map-stage" data-pmap-stage style="width:${this.mapWidth}px;height:${this.mapHeight}px;">
                ${stageMediaHtml}
              </div>
              <div class="player-map-pins-layer" data-pmap-pins></div>
              <div class="player-map-legend">
                <span>📍 Ubicación actual</span>
                ${
                  isFullDev
                    ? `<span>📐 ${Math.round(atlas.world.widthKm).toLocaleString('es-AR')} × ${Math.round(atlas.world.heightKm).toLocaleString('es-AR')} km</span>`
                    : '<span>🌫 Zona oscurecida: sin explorar</span><span>??? Lugar por descubrir</span>'
                }
              </div>
              <div class="player-map-zoom">
                <button type="button" class="player-map-action-btn" data-pmap-zoom-out>−</button>
                <span data-pmap-zoom-badge style="min-width:44px;text-align:center;font-size:0.78rem;font-weight:700;">100%</span>
                <button type="button" class="player-map-action-btn" data-pmap-zoom-in>+</button>
                <button type="button" class="player-map-action-btn" data-pmap-fit>Centrar</button>
              </div>
            </div>

            <aside class="player-map-detail-card" data-pmap-detail></aside>
          </div>
        </div>
      </div>
    `;

    this.viewportEl = this.host.querySelector<HTMLDivElement>('[data-pmap-viewport]');
    this.stageEl = this.host.querySelector<HTMLDivElement>('[data-pmap-stage]');
    this.pinsEl = this.host.querySelector<HTMLDivElement>('[data-pmap-pins]');
    this.zoomBadgeEl = this.host.querySelector<HTMLSpanElement>('[data-pmap-zoom-badge]');
    this.detailEl = this.host.querySelector<HTMLElement>('[data-pmap-detail]');

    this.bindModalEvents();
    this.renderPins();
    this.renderDetailCard();
    this.fitToActiveBounds();
  }

  private renderGenshinFogStage(baseLayerUrl: string, biomasLayerUrl: string): string {
    if (!this.atlas || !this.discovery) return '';
    const discoveredSettlements = this.atlas.settlements.filter((s) =>
      this.discovery!.discoveredSettlementIds.includes(s.id)
    );

    // Cada lugar descubierto despeja un área circular suave (~260px en Escala 6 ≈ 170 km de horizonte)
    const revealCircles = discoveredSettlements
      .map((s) => {
        const cx = Math.round(s.x * this.mapWidth);
        const cy = Math.round(s.y * this.mapHeight);
        const r = s.kind === 'capital' ? 320 : s.kind === 'ciudad' ? 270 : 220;
        return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#kymos-fog-reveal-grad)" />`;
      })
      .join('');

    return `
      <img class="player-map-img player-map-img-fog-base" src="${escapeHtml(baseLayerUrl)}" alt="Contorno del mundo" draggable="false" />
      <svg class="player-map-fog-svg" viewBox="0 0 ${this.mapWidth} ${this.mapHeight}" preserveAspectRatio="none">
        <defs>
          <radialGradient id="kymos-fog-reveal-grad">
            <stop offset="0%" stop-color="white" stop-opacity="1" />
            <stop offset="68%" stop-color="white" stop-opacity="0.95" />
            <stop offset="100%" stop-color="white" stop-opacity="0" />
          </radialGradient>
          <mask id="kymos-fog-reveal-mask">
            <rect width="${this.mapWidth}" height="${this.mapHeight}" fill="black" />
            ${revealCircles}
          </mask>
        </defs>
        <image
          href="${escapeHtml(biomasLayerUrl)}"
          width="${this.mapWidth}"
          height="${this.mapHeight}"
          mask="url(#kymos-fog-reveal-mask)"
        />
      </svg>
    `;
  }

  private renderPins(): void {
    if (!this.atlas || !this.discovery || !this.pinsEl) return;
    const isFullDev = this.isFullDevMode();
    const unlockedSet = new Set(this.discovery.unlockedRegionIds);
    const parts: string[] = [];

    if (isFullDev) {
      for (const r of this.atlas.regions) {
        parts.push(`
          <button type="button" class="player-map-pin is-region"
            data-norm-x="${r.x}" data-norm-y="${r.y}" data-min-zoom="1.2" data-always-show="${r.status !== 'planificada' ? '1' : '0'}"
            title="Región: ${escapeHtml(r.name)}">
            <span>${escapeHtml(r.name)}</span>
          </button>
        `);
      }
    }

    const settlements = isFullDev
      ? this.atlas.settlements
      : this.atlas.settlements.filter((s) => unlockedSet.has(s.regionId));

    for (const s of settlements) {
      const vis = isFullDev ? 'discovered' : getSettlementVisibility(s.id, this.discovery);
      const isCurrent = this.discovery.currentSettlementId === s.id;
      const isSelected = this.selectedSettlementId === s.id;

      let label = s.name;
      let icon = isCurrent ? '📍' : s.kind === 'capital' ? '★' : s.planId ? '🏘' : '•';
      let extraClass = '';

      if (vis === 'unknown') {
        label = '???';
        icon = '?';
        extraClass = 'is-unknown';
      } else if (vis === 'mentioned') {
        icon = '✦';
        extraClass = 'is-mentioned';
      }
      if (isCurrent) extraClass += ' is-current';
      if (isSelected) extraClass += ' is-selected';

      const minZoom = isFullDev
        ? s.kind === 'capital'
          ? 1.7
          : s.kind === 'ciudad'
            ? 2.5
            : s.kind === 'pueblo'
              ? 3.4
              : 4.4
        : 0;
      const alwaysShow = !isFullDev || isCurrent || isSelected || Boolean(s.planId);

      parts.push(`
        <button
          type="button"
          class="player-map-pin ${extraClass}"
          data-pmap-settlement="${escapeHtml(s.id)}"
          data-norm-x="${s.x}"
          data-norm-y="${s.y}"
          data-min-zoom="${minZoom}"
          data-always-show="${alwaysShow ? '1' : '0'}"
          title="${escapeHtml(label)}"
        >
          <span aria-hidden="true">${icon}</span>
          <span>${escapeHtml(label)}</span>
        </button>
      `);
    }

    this.pinsEl.innerHTML = parts.join('');
    this.pins = [];
    this.pinsEl.querySelectorAll<HTMLElement>('[data-norm-x]').forEach((el) => {
      this.pins.push({
        el,
        normX: Number.parseFloat(el.dataset.normX ?? '0.5'),
        normY: Number.parseFloat(el.dataset.normY ?? '0.5'),
        minZoom: Number.parseFloat(el.dataset.minZoom ?? '0'),
        alwaysShow: el.dataset.alwaysShow === '1',
      });
    });
    this.applyTransform();
  }

  private renderDetailCard(): void {
    if (!this.atlas || !this.discovery || !this.detailEl) return;
    const isFullDev = this.isFullDevMode();
    const s = this.atlas.settlements.find((item) => item.id === this.selectedSettlementId) ?? null;

    if (!s) {
      this.detailEl.innerHTML = `
        <h3>Diario del Viajero</h3>
        <p class="player-map-detail-text">
          Selecciona un lugar en el mapa para consultar su historia, recursos conocidos y distancia de viaje desde tu posición actual.
        </p>
        <div class="player-map-detail-meta">
          <div><strong>Lugares descubiertos:</strong> ${this.discovery.discoveredSettlementIds.length}</div>
          <div><strong>Lugares mencionados:</strong> ${this.discovery.mentionedSettlementIds.length}</div>
        </div>
      `;
      return;
    }

    const vis = isFullDev ? 'discovered' : getSettlementVisibility(s.id, this.discovery);
    const isCurrent = this.discovery.currentSettlementId === s.id;
    const region = this.atlas.regions.find((r) => r.id === s.regionId);

    const devPreviewButtons =
      import.meta.env.DEV && !isFullDev && vis !== 'discovered'
        ? `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            ${
              vis === 'unknown'
                ? `<button type="button" class="player-map-action-btn" data-pmap-sim-mention="${escapeHtml(s.id)}">🧪 Dev: Marcar mencionado</button>`
                : ''
            }
            <button type="button" class="player-map-action-btn" data-pmap-sim-discover="${escapeHtml(s.id)}">🧪 Dev: Descubrir área</button>
          </div>
        `
        : '';

    if (vis === 'unknown') {
      this.detailEl.innerHTML = `
        <h3>???</h3>
        <div class="player-map-detail-meta">
          <div><strong>Estado:</strong> Lugar inexplorado</div>
          <div><strong>Región:</strong> ${escapeHtml(region?.name ?? 'Desconocida')}</div>
        </div>
        <p class="player-map-detail-text">
          Aún no has visitado ni escuchado rumores sobre este asentamiento. Llega hasta esta zona o conversa con viajeros para despejar la niebla.
        </p>
        ${devPreviewButtons}
      `;
      this.bindDetailButtons();
      return;
    }

    const travelHtml = this.buildTravelEstimateHtml(s);
    const resourcesHtml =
      (s.resources ?? []).length > 0
        ? `<div class="player-map-chips">${s.resources.map((r) => `<span class="player-map-chip">${escapeHtml(r)}</span>`).join('')}</div>`
        : '<span class="player-map-sub">Aún sin recursos catalogados.</span>';

    this.detailEl.innerHTML = `
      <h3>${isCurrent ? '📍 ' : ''}${escapeHtml(s.name)}</h3>
      <div class="player-map-detail-meta">
        <div><strong>Categoría:</strong> ${escapeHtml(s.kind)} · <strong>Región:</strong> ${escapeHtml(region?.name ?? '—')}</div>
        <div><strong>Superficie:</strong> ${formatAreaKm2(s.areaKm2)}</div>
        <div><strong>Estado exploración:</strong> ${isCurrent ? 'Tu ubicación actual' : vis === 'discovered' ? 'Descubierto' : 'Mencionado (sin visitar)'}</div>
      </div>

      ${
        s.history
          ? `<p class="player-map-detail-text">${escapeHtml(s.history)}</p>`
          : '<p class="player-map-detail-text">Crónica local pendiente de descubrir.</p>'
      }

      ${s.relevantData ? `<div class="player-map-detail-meta"><strong>Datos relevantes:</strong><span>${escapeHtml(s.relevantData)}</span></div>` : ''}

      <div>
        <div style="font-size:0.75rem;color:rgba(243,199,132,0.85);font-weight:700;margin-bottom:4px;">RECURSOS CONOCIDOS</div>
        ${resourcesHtml}
      </div>

      ${travelHtml}
      ${devPreviewButtons}
    `;

    this.bindDetailButtons();
  }

  private buildTravelEstimateHtml(target: WorldSettlement): string {
    if (!this.atlas || !this.discovery?.currentSettlementId) return '';
    if (this.discovery.currentSettlementId === target.id) {
      return '<div class="player-map-detail-meta"><strong>📍 Estás aquí ahora mismo.</strong></div>';
    }
    const quote = computeTravelQuote(this.atlas, this.discovery.currentSettlementId, target.id);
    if (!quote.reachable) {
      return '<div class="player-map-detail-meta"><strong>🧭 Viaje:</strong> Sin ruta directa registrada desde tu ubicación actual.</div>';
    }
    return `
      <div class="player-map-detail-meta">
        <div><strong>🧭 Distancia desde tu ubicación:</strong> ${formatDistanceKm(quote.totalDistanceKm)}</div>
        <div><strong>💰 Tarifa futura estimada:</strong> ~${quote.estimatedCostGold.toLocaleString('es-AR')} oro</div>
        <div style="font-size:0.72rem;opacity:0.78;">Sistema de viajes pagos próximamente disponible.</div>
      </div>
    `;
  }

  private bindDetailButtons(): void {
    if (!this.detailEl || !this.discovery) return;
    this.detailEl.querySelector<HTMLButtonElement>('[data-pmap-sim-mention]')?.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLButtonElement).dataset.pmapSimMention;
      if (!id || !this.discovery) return;
      this.discovery = mentionSettlement(this.discovery, id);
      this.syncDiscoveryPersistence();
      this.renderPins();
      this.renderDetailCard();
    });

    this.detailEl.querySelector<HTMLButtonElement>('[data-pmap-sim-discover]')?.addEventListener('click', (e) => {
      const id = (e.currentTarget as HTMLButtonElement).dataset.pmapSimDiscover;
      if (!id || !this.discovery) return;
      this.discovery = discoverSettlement(this.discovery, id);
      this.syncDiscoveryPersistence();
      this.mountModal();
    });
  }

  private syncDiscoveryPersistence(): void {
    if (!this.discovery) return;
    persistDiscoveryLocal(this.discovery);
    const apiBase = getBackendApiBaseUrl();
    if (!apiBase) return;
    void fetch(`${apiBase}/api/world/discovery/${encodeURIComponent(this.playerId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(this.discovery),
    }).catch(() => {});
  }

  private bindModalEvents(): void {
    this.host.querySelector('[data-player-map-close]')?.addEventListener('click', () => this.close());
    this.host.querySelector('[data-player-map-backdrop]')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });

    this.host.querySelectorAll<HTMLButtonElement>('[data-pmap-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.devFullMapMode = btn.dataset.pmapMode === 'dev';
        this.mountModal();
      });
    });

    this.host.querySelector('[data-pmap-zoom-in]')?.addEventListener('click', () => this.zoomBy(1.25));
    this.host.querySelector('[data-pmap-zoom-out]')?.addEventListener('click', () => this.zoomBy(0.8));
    this.host.querySelector('[data-pmap-fit]')?.addEventListener('click', () => this.fitToActiveBounds());

    if (!this.viewportEl) return;

    this.viewportEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (!this.viewportEl) return;
        const rect = this.viewportEl.getBoundingClientRect();
        const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
        this.zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor);
      },
      { passive: false }
    );

    this.viewportEl.addEventListener('pointerdown', (e) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.player-map-zoom') || target?.closest('.player-map-legend')) return;
      if (e.button !== 0) return;
      this.isDragging = true;
      this.dragMoved = false;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragOriginX = this.offsetX;
      this.dragOriginY = this.offsetY;
    });

    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);

    this.viewportEl.addEventListener('click', (e) => {
      if (this.dragMoved) return;
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-pmap-settlement]');
      if (btn?.dataset.pmapSettlement) {
        this.selectedSettlementId = btn.dataset.pmapSettlement;
        this.renderPins();
        this.renderDetailCard();
      }
    });

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.updateMinScale();
        if (this.scale < this.minScale) this.scale = this.minScale;
        this.clampOffsets();
        this.applyTransform();
      });
      this.resizeObserver.observe(this.viewportEl);
    }
  }

  private detachViewportListeners(): void {
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private readonly handlePointerMove = (e: PointerEvent): void => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (Math.hypot(dx, dy) > 4) this.dragMoved = true;
    this.offsetX = this.dragOriginX + dx;
    this.offsetY = this.dragOriginY + dy;
    this.clampOffsets();
    this.applyTransform();
  };

  private readonly handlePointerUp = (): void => {
    this.isDragging = false;
  };

  private updateMinScale(): void {
    const rect = this.viewportEl?.getBoundingClientRect();
    const vw = rect?.width || 900;
    const vh = rect?.height || 600;
    const regionPixelW = this.mapWidth * this.activeBounds.width;
    const regionPixelH = this.mapHeight * this.activeBounds.height;
    const fit = Math.min(vw / regionPixelW, vh / regionPixelH);
    this.minScale = Math.max(0.1, Math.min(this.maxScale, fit));
  }

  private fitToActiveBounds(): void {
    this.updateMinScale();
    const rect = this.viewportEl?.getBoundingClientRect();
    const vw = rect?.width || 900;
    const vh = rect?.height || 600;
    this.scale = this.minScale;
    this.offsetX = vw / 2 - this.activeBounds.centerX * this.mapWidth * this.scale;
    this.offsetY = vh / 2 - this.activeBounds.centerY * this.mapHeight * this.scale;
    this.clampOffsets();
    this.applyTransform();
  }

  private zoomBy(factor: number): void {
    const rect = this.viewportEl?.getBoundingClientRect();
    this.zoomAt((rect?.width || 900) / 2, (rect?.height || 600) / 2, factor);
  }

  private zoomAt(cursorX: number, cursorY: number, factor: number): void {
    this.updateMinScale();
    const prev = this.scale;
    const next = Math.max(this.minScale, Math.min(this.maxScale, prev * factor));
    const ratio = next / prev;
    this.offsetX = cursorX - (cursorX - this.offsetX) * ratio;
    this.offsetY = cursorY - (cursorY - this.offsetY) * ratio;
    this.scale = next;
    this.clampOffsets();
    this.applyTransform();
  }

  private clampOffsets(): void {
    const rect = this.viewportEl?.getBoundingClientRect();
    const vw = rect?.width || 900;
    const vh = rect?.height || 600;

    const minBoundX = this.activeBounds.minX * this.mapWidth * this.scale;
    const maxBoundX = this.activeBounds.maxX * this.mapWidth * this.scale;
    const minBoundY = this.activeBounds.minY * this.mapHeight * this.scale;
    const maxBoundY = this.activeBounds.maxY * this.mapHeight * this.scale;

    const boundW = maxBoundX - minBoundX;
    const boundH = maxBoundY - minBoundY;

    if (boundW <= vw) {
      this.offsetX = (vw - boundW) / 2 - minBoundX;
    } else {
      const maxOffX = -minBoundX;
      const minOffX = vw - maxBoundX;
      this.offsetX = Math.min(maxOffX, Math.max(minOffX, this.offsetX));
    }

    if (boundH <= vh) {
      this.offsetY = (vh - boundH) / 2 - minBoundY;
    } else {
      const maxOffY = -minBoundY;
      const minOffY = vh - maxBoundY;
      this.offsetY = Math.min(maxOffY, Math.max(minOffY, this.offsetY));
    }
  }

  private applyTransform(): void {
    if (!this.stageEl || !this.viewportEl) return;
    const rect = this.viewportEl.getBoundingClientRect();
    const vw = rect.width || 900;
    const vh = rect.height || 600;
    const scaledW = this.mapWidth * this.scale;
    const scaledH = this.mapHeight * this.scale;

    this.stageEl.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px) scale(${this.scale})`;
    if (this.zoomBadgeEl) {
      this.zoomBadgeEl.textContent = `${Math.round(this.scale * 100)}%`;
    }

    const relZoom = this.scale / this.minScale;
    const pad = 110;
    for (const pin of this.pins) {
      if (!pin.alwaysShow && relZoom < pin.minZoom) {
        pin.el.style.display = 'none';
        continue;
      }
      const sx = this.offsetX + pin.normX * scaledW;
      const sy = this.offsetY + pin.normY * scaledH;
      if (sx < -pad || sx > vw + pad || sy < -pad || sy > vh + pad) {
        pin.el.style.display = 'none';
        continue;
      }
      pin.el.style.display = '';
      pin.el.style.transform = `translate3d(${Math.round(sx)}px, ${Math.round(sy)}px, 0) translate(-50%, -50%)`;
    }
  }
}
