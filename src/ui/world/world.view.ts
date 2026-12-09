import {
  CHARACTER_STAT_LIST,
  createPlayerCharacterProfile,
  getDefaultPlayableCharacter,
  getGenderLabel,
  type PlayerCharacterProfile,
} from '../../core/characters';
import { createStarterValleyMap } from '../../core/map-editor';
import {
  CameraSettingsStore,
  MAX_CAMERA_SPEED,
  MIN_CAMERA_SPEED,
} from '../../core/services/camera-settings';
import { WorldUiSettingsStore } from '../../core/services/world-ui-settings';
import {
  loadWorldMap,
  type ActiveIdleEmoteKind,
  type ObjectInteractionMenu,
  type PublishedMapEntry,
  type WorldMapLoadResult,
} from '../../core/world';
import {
  isFullscreenActive,
  isFullscreenSupported,
  onFullscreenChange,
  toggleFullscreen,
} from '../../platform/fullscreen';
import { TouchJoystickController } from '../../platform/touch-joystick';
import { WorldViewport, type WorldObjectInteractEvent } from '../../scenes/world';
import { PlayerProfileDrawer } from './player-profile-drawer';
import { PlayerWorldMapModal } from './player-world-map.view';

export interface WorldViewOptions {
  root: HTMLElement;
  initialLoad: WorldMapLoadResult;
  characterProfile?: PlayerCharacterProfile | null;
  exitLabel?: string;
  onExitToTitle: () => void;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Vista jugable principal de Kymos:
 * monta el visor HD-2D `WorldViewport`, un HUD limpio (solo iconos de Pantalla completa y Menú
 * arriba a la derecha), el joystick táctil en móvil/tablet y el menú de pausa (`Esc`) con
 * la sección «Cámara» (ángulo, zoom y velocidades) y selector de escenario.
 */
export class WorldView {
  private readonly root: HTMLElement;
  private readonly onExitToTitle: () => void;
  private readonly exitLabel: string;
  private readonly characterProfile: PlayerCharacterProfile | null;
  private readonly viewport: WorldViewport;
  private readonly joystickController: TouchJoystickController;
  private readonly cameraSettingsStore: CameraSettingsStore;
  private readonly worldUiSettingsStore: WorldUiSettingsStore;
  private readonly profileDrawer: PlayerProfileDrawer;
  private readonly worldMapModal: PlayerWorldMapModal;

  private readonly mapNameEl: HTMLElement;
  private readonly mapSubEl: HTMLElement;
  private readonly cameraReadoutEl: HTMLElement;
  private readonly zoomReadoutEl: HTMLElement;
  private readonly cameraSectionToggleEl: HTMLButtonElement;
  private readonly cameraSectionBodyEl: HTMLElement;
  private readonly rotSpeedInputEl: HTMLInputElement;
  private readonly rotSpeedValueEl: HTMLElement;
  private readonly panSpeedInputEl: HTMLInputElement;
  private readonly panSpeedValueEl: HTMLElement;
  private readonly zoomSpeedInputEl: HTMLInputElement;
  private readonly zoomSpeedValueEl: HTMLElement;
  private readonly pauseBackdropEl: HTMLElement;
  private readonly pauseSubtitleEl: HTMLElement;
  private readonly mapSelectEl: HTMLSelectElement;
  private readonly nameplateToggleEl: HTMLInputElement | null;
  private readonly toastEl: HTMLElement;
  private readonly contextMenuEl: HTMLElement;
  private readonly fullscreenBtnEl: HTMLButtonElement | null;
  private readonly unsubscribeFullscreen: () => void;

  private availableMaps: PublishedMapEntry[];
  private activeFilename: string;
  private activeInteractionMenu: ObjectInteractionMenu | null = null;
  private toastTimeout: number | undefined;
  private isSwitchingMap = false;
  private disposed = false;

  constructor(options: WorldViewOptions) {
    this.root = options.root;
    this.onExitToTitle = options.onExitToTitle;
    this.exitLabel = options.exitLabel ?? 'Volver a la pantalla inicial';
    this.characterProfile =
      options.characterProfile ??
      createPlayerCharacterProfile({
        name: 'Viajero',
        gender: 'no-binario',
        speciesId: getDefaultPlayableCharacter().id,
      });
    this.availableMaps = options.initialLoad.availableMaps;
    this.activeFilename = options.initialLoad.filename ?? '__starter__';
    this.cameraSettingsStore = new CameraSettingsStore();
    this.worldUiSettingsStore = new WorldUiSettingsStore();

    this.root.innerHTML = this.renderShell(options.initialLoad);

    const stageEl = this.requireElement<HTMLElement>('[data-world-stage]');
    const touchPadEl = this.requireElement<HTMLElement>('[data-world-touch-pad]');
    const floatingJoystickEl = this.requireElement<HTMLElement>('[data-world-floating-joystick]');
    const floatingKnobEl = this.requireElement<HTMLElement>('[data-world-floating-knob]');
    const dockedJoystickEl = this.requireElement<HTMLElement>('[data-world-docked-joystick]');
    const dockedKnobEl = this.requireElement<HTMLElement>('[data-world-docked-knob]');

    this.mapNameEl = this.requireElement<HTMLElement>('[data-world-map-name]');
    this.mapSubEl = this.requireElement<HTMLElement>('[data-world-map-sub]');
    this.cameraReadoutEl = this.requireElement<HTMLElement>('[data-world-camera-readout]');
    this.zoomReadoutEl = this.requireElement<HTMLElement>('[data-world-zoom-readout]');
    this.cameraSectionToggleEl = this.requireElement<HTMLButtonElement>(
      '[data-world-action="toggle-camera-section"]'
    );
    this.cameraSectionBodyEl = this.requireElement<HTMLElement>('[data-world-camera-section]');
    this.rotSpeedInputEl = this.requireElement<HTMLInputElement>('[data-cam-speed="rotation"]');
    this.rotSpeedValueEl = this.requireElement<HTMLElement>('[data-cam-speed-value="rotation"]');
    this.panSpeedInputEl = this.requireElement<HTMLInputElement>('[data-cam-speed="pan"]');
    this.panSpeedValueEl = this.requireElement<HTMLElement>('[data-cam-speed-value="pan"]');
    this.zoomSpeedInputEl = this.requireElement<HTMLInputElement>('[data-cam-speed="zoom"]');
    this.zoomSpeedValueEl = this.requireElement<HTMLElement>('[data-cam-speed-value="zoom"]');
    this.pauseBackdropEl = this.requireElement<HTMLElement>('[data-world-pause]');
    this.pauseSubtitleEl = this.requireElement<HTMLElement>('[data-world-pause-sub]');
    this.mapSelectEl = this.requireElement<HTMLSelectElement>('[data-world-map-select]');
    this.nameplateToggleEl = this.root.querySelector<HTMLInputElement>(
      '[data-world-toggle-nameplate]'
    );
    this.toastEl = this.requireElement<HTMLElement>('[data-world-toast]');
    this.contextMenuEl = this.requireElement<HTMLElement>('[data-world-context-menu]');
    const profileHostEl = this.requireElement<HTMLElement>('[data-world-profile-host]');
    this.profileDrawer = new PlayerProfileDrawer({
      host: profileHostEl,
      profile: this.characterProfile,
      onNotify: (msg) => this.showToast(msg),
    });
    const worldMapHostEl = this.requireElement<HTMLElement>('[data-world-map-modal-host]');
    this.worldMapModal = new PlayerWorldMapModal({
      host: worldMapHostEl,
      playerId: this.characterProfile?.name ?? 'viajero-local',
      onVisibilityChange: (open) => {
        if (open) {
          this.hideInteractionMenu();
          this.profileDrawer.close();
          this.pauseBackdropEl.classList.add('hidden');
          this.joystickController.reset();
          this.viewport.setPaused(true);
        } else if (this.pauseBackdropEl.classList.contains('hidden')) {
          this.viewport.setPaused(false);
        }
      },
    });
    this.fullscreenBtnEl = this.root.querySelector<HTMLButtonElement>(
      '[data-world-action="fullscreen"]'
    );
    this.unsubscribeFullscreen = this.setupFullscreenButton();

    this.viewport = new WorldViewport({
      container: stageEl,
      map: options.initialLoad.map,
      characterSpriteSheetUrl: this.characterProfile?.spriteSheetUrl,
      characterFaceRig: this.characterProfile?.faceRig,
      playerName: this.characterProfile?.name ?? null,
      showNameplate: this.worldUiSettingsStore.getSettings().showPlayerNameplate,
      cameraSettings: this.cameraSettingsStore.getSettings(),
      onCameraChange: (snapshot) => {
        this.cameraReadoutEl.textContent = `${snapshot.angleDeg}°`;
        this.zoomReadoutEl.textContent = `${snapshot.zoomPercent}%`;
      },
      onPauseToggle: () => {
        if (this.worldMapModal.isOpen()) {
          this.worldMapModal.close();
          return;
        }
        if (!this.contextMenuEl.classList.contains('hidden')) {
          this.hideInteractionMenu();
          return;
        }
        if (this.profileDrawer.isOpen()) {
          this.profileDrawer.close();
          return;
        }
        this.togglePause();
      },
      onPlayerInteract: (event) => this.showPlayerContextMenu(event),
      onObjectInteract: (event) => this.showInteractionMenu(event),
      onDismissInteraction: () => this.hideInteractionMenu(),
      onNavigationBlocked: (message) => this.showToast(message, 'warning'),
    });

    this.joystickController = new TouchJoystickController(
      {
        canvasSurface: this.viewport.getCanvasElement(),
        portraitPadSurface: touchPadEl,
        floatingJoystickEl,
        floatingKnobEl,
        dockedJoystickEl,
        dockedKnobEl,
      },
      (vector) => this.viewport.setJoystickVector(vector),
      () => !this.disposed && !this.viewport.isPaused()
    );

    this.bindHudEvents();
    window.addEventListener('keydown', this.handleGlobalKeyDown);
    this.syncCameraSettingsInputs();
    this.syncMapSelectOptions();

    if (options.initialLoad.warning) {
      this.showToast(options.initialLoad.warning);
    } else if (this.characterProfile) {
      this.showToast(
        `✦ ${this.characterProfile.name} (${this.characterProfile.latinSpeciesName}) llega al valle`
      );
    }
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.toastTimeout !== undefined) {
      window.clearTimeout(this.toastTimeout);
    }
    this.unsubscribeFullscreen();
    window.removeEventListener('keydown', this.handleGlobalKeyDown);
    this.joystickController.destroy();
    this.worldMapModal.dispose();
    this.profileDrawer.dispose();
    this.viewport.dispose();
    this.root.innerHTML = '';
  }

  private renderShell(loadResult: WorldMapLoadResult): string {
    const map = loadResult.map;
    const subtitle = `${map.width}×${map.height} tiles · Valle al Atardecer`;
    const profile = this.characterProfile;

    const travelerPillHtml = profile
      ? `
          <button
            type="button"
            class="world-traveler-pill"
            data-world-action="toggle-profile"
            title="Abrir Mi Perfil, Equipamiento y Bolsa de ${escapeHtml(profile.name)}"
          >
            <img
              class="world-traveler-portrait"
              src="${escapeHtml(profile.portraitUrl)}"
              alt="${escapeHtml(profile.latinSpeciesName)}"
              width="36"
              height="36"
              draggable="false"
            />
            <div class="world-traveler-meta">
              <span class="world-traveler-name">${escapeHtml(profile.name)}</span>
              <span class="world-traveler-species">${escapeHtml(profile.latinSpeciesName)}</span>
            </div>
          </button>
        `
      : '';

    const pauseCharacterCardHtml = profile
      ? `
          <div class="world-pause-character-card">
            <div class="world-pause-char-top">
              <img
                class="world-pause-char-portrait"
                src="${escapeHtml(profile.portraitUrl)}"
                alt="${escapeHtml(profile.latinSpeciesName)}"
                width="54"
                height="54"
                draggable="false"
              />
              <div class="world-pause-char-meta">
                <div class="world-pause-char-name-row">
                  <strong class="world-pause-char-name">${escapeHtml(profile.name)}</strong>
                  <span class="world-pause-char-gender">${escapeHtml(getGenderLabel(profile.gender))}</span>
                </div>
                <span class="world-pause-char-species">${escapeHtml(profile.latinSpeciesName)} · ${escapeHtml(profile.commonSpeciesName)}</span>
              </div>
            </div>
            <div class="world-pause-stats-mini">
              ${CHARACTER_STAT_LIST.map(
                (stat) => `
                  <div class="world-pause-stat-chip ${profile.baseStats[stat.key] >= 4 ? 'is-high' : ''}" title="${escapeHtml(stat.label)}: ${escapeHtml(stat.description)}">
                    <span>${escapeHtml(stat.shortLabel)}</span>
                    <strong>${profile.baseStats[stat.key]}</strong>
                  </div>
                `
              ).join('')}
            </div>
          </div>
        `
      : '';

    return `
      <div class="world-stage" data-world-stage>
        <header class="world-hud-top">
          <div class="world-hud-left">
            ${travelerPillHtml}
            <div class="world-location-pill">
              <span class="world-location-icon" aria-hidden="true">✦</span>
              <div class="world-location-meta">
                <span class="world-location-name" data-world-map-name>${escapeHtml(map.name)}</span>
                <span class="world-location-sub" data-world-map-sub>${escapeHtml(subtitle)}</span>
              </div>
            </div>
          </div>

          <div class="world-hud-actions">
            <button
              type="button"
              class="world-hud-btn world-hud-btn-icon"
              data-world-action="world-map"
              title="Mapa del Mundo (M)"
              aria-label="Abrir Mapa del Mundo"
            >
              <span aria-hidden="true">🗺</span>
            </button>
            <button
              type="button"
              class="world-hud-btn world-hud-btn-icon"
              data-world-action="fullscreen"
              title="Pantalla completa (F)"
              aria-label="Activar pantalla completa"
            >
              <span aria-hidden="true">⛶</span>
            </button>
            <button
              type="button"
              class="world-hud-btn world-hud-btn-icon"
              data-world-action="pause"
              title="Menú de pausa y cámara (Esc)"
              aria-label="Abrir menú de pausa"
            >
              <span aria-hidden="true">☰</span>
            </button>
          </div>
        </header>

        <div class="world-toast" data-world-toast role="status" aria-live="polite"></div>

        <div
          class="world-context-menu hidden"
          data-world-context-menu
          role="menu"
          aria-label="Acciones"
        ></div>

        <div class="world-profile-host hidden" data-world-profile-host></div>

        <div class="hidden" data-world-map-modal-host></div>

        <div class="world-controls-hint" aria-hidden="true">
          Clic izq. caminar / interactuar · <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mover · <kbd>Shift</kbd> correr · <kbd>Space</kbd> saltar · <kbd>Q</kbd>/<kbd>E</kbd> girar · <kbd>M</kbd> mapa · <kbd>Esc</kbd> menú
        </div>

        <div class="world-floating-joystick hidden" data-world-floating-joystick aria-hidden="true">
          <div class="world-joystick-knob" data-world-floating-knob></div>
        </div>

        <div class="world-touch-pad" data-world-touch-pad aria-label="Joystick táctil de movimiento">
          <div class="world-docked-joystick" data-world-docked-joystick>
            <div class="world-joystick-knob" data-world-docked-knob></div>
          </div>
        </div>

        <div class="world-pause-backdrop hidden" data-world-pause role="dialog" aria-modal="true" aria-label="Menú de pausa">
          <div class="world-pause-card">
            <div class="world-pause-header">
              <span class="world-pause-eyebrow">Kymos · Menú</span>
              <h2 class="world-pause-title">Tu viaje en el valle</h2>
              <p class="world-pause-subtitle" data-world-pause-sub>${escapeHtml(map.name)}</p>
            </div>

            ${pauseCharacterCardHtml}

            <div class="world-pause-map-picker">
              <label class="world-pause-map-label" for="world-map-select">Escenario activo</label>
              <select id="world-map-select" class="world-pause-map-select" data-world-map-select></select>
            </div>

            ${
              profile
                ? `
                  <label class="world-pause-toggle-row">
                    <input
                      type="checkbox"
                      data-world-toggle-nameplate
                      ${this.worldUiSettingsStore.getSettings().showPlayerNameplate ? 'checked' : ''}
                    />
                    <span>Mostrar nombre sobre el personaje</span>
                  </label>
                `
                : ''
            }

            <div class="world-pause-camera-box">
              <button
                type="button"
                class="world-pause-accordion-btn"
                data-world-action="toggle-camera-section"
                aria-expanded="false"
              >
                <span>🎥 Cámara (ángulo, zoom y velocidades)</span>
                <span class="world-accordion-chevron" aria-hidden="true">▸</span>
              </button>

              <div class="world-pause-camera-body hidden" data-world-camera-section>
                <div class="world-camera-controls-grid">
                  <div class="world-camera-control-row">
                    <span class="world-camera-control-label">Ángulo</span>
                    <div class="world-camera-stepper">
                      <button type="button" class="world-hud-btn" data-world-action="rot-left" title="Girar a la izquierda (Q)">↺</button>
                      <span class="world-camera-readout" data-world-camera-readout>45°</span>
                      <button type="button" class="world-hud-btn" data-world-action="rot-right" title="Girar a la derecha (E)">↻</button>
                    </div>
                  </div>

                  <div class="world-camera-control-row">
                    <span class="world-camera-control-label">Zoom (125%–250%)</span>
                    <div class="world-camera-stepper">
                      <button type="button" class="world-hud-btn" data-world-action="zoom-out" title="Alejar cámara">−</button>
                      <span class="world-camera-readout world-zoom-readout" data-world-zoom-readout>125%</span>
                      <button type="button" class="world-hud-btn" data-world-action="zoom-in" title="Acercar cámara">+</button>
                    </div>
                  </div>
                </div>

                <label class="world-speed-row">
                  <div class="world-speed-row-top">
                    <span>Velocidad de rotación (Q/E y rueda)</span>
                    <strong data-cam-speed-value="rotation">1.0×</strong>
                  </div>
                  <input
                    type="range"
                    min="${MIN_CAMERA_SPEED}"
                    max="${MAX_CAMERA_SPEED}"
                    step="0.1"
                    value="1.0"
                    data-cam-speed="rotation"
                  />
                </label>

                <label class="world-speed-row">
                  <div class="world-speed-row-top">
                    <span>Movimiento de cámara (clic derecho)</span>
                    <strong data-cam-speed-value="pan">1.0×</strong>
                  </div>
                  <input
                    type="range"
                    min="${MIN_CAMERA_SPEED}"
                    max="${MAX_CAMERA_SPEED}"
                    step="0.1"
                    value="1.0"
                    data-cam-speed="pan"
                  />
                </label>

                <label class="world-speed-row">
                  <div class="world-speed-row-top">
                    <span>Velocidad de zoom</span>
                    <strong data-cam-speed-value="zoom">1.0×</strong>
                  </div>
                  <input
                    type="range"
                    min="${MIN_CAMERA_SPEED}"
                    max="${MAX_CAMERA_SPEED}"
                    step="0.1"
                    value="1.0"
                    data-cam-speed="zoom"
                  />
                </label>

                <div class="world-camera-footer-actions">
                  <button type="button" class="world-camera-mini-btn" data-world-action="reset-camera">
                    Centrar cámara (R)
                  </button>
                  <button type="button" class="world-camera-mini-btn" data-world-action="reset-camera-speeds">
                    Restaurar velocidades
                  </button>
                </div>
              </div>
            </div>

            <div class="world-pause-actions">
              <button type="button" class="world-pause-btn world-pause-btn-primary" data-world-action="resume">
                ✦ Continuar aventura
              </button>
              <button type="button" class="world-pause-btn" data-world-action="world-map">
                🗺 Mapa del Mundo (M)
              </button>
              <button type="button" class="world-pause-btn world-pause-btn-exit" data-world-action="exit-title">
                ${escapeHtml(this.exitLabel)}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private bindHudEvents(): void {
    this.root.addEventListener('click', (event) => {
      const target = event.target as HTMLElement | null;

      const playerActionBtn = target?.closest<HTMLButtonElement>('[data-player-action-id]');
      if (playerActionBtn) {
        const playerAction = playerActionBtn.dataset.playerActionId;
        if (playerAction) {
          this.handlePlayerActionClick(playerAction);
        }
        return;
      }

      const interactionBtn = target?.closest<HTMLButtonElement>('[data-object-action-id]');
      if (interactionBtn) {
        const actionId = interactionBtn.dataset.objectActionId;
        if (actionId) {
          this.handleObjectActionClick(actionId);
        }
        return;
      }

      const btn = target?.closest<HTMLButtonElement>('[data-world-action]');
      if (!btn) return;

      const action = btn.dataset.worldAction;
      switch (action) {
        case 'rot-left':
          this.viewport.rotateCameraByStep(-45);
          break;
        case 'rot-right':
          this.viewport.rotateCameraByStep(45);
          break;
        case 'zoom-in':
          this.viewport.zoomIn();
          break;
        case 'zoom-out':
          this.viewport.zoomOut();
          break;
        case 'toggle-camera-section':
          this.setCameraSectionOpen(this.cameraSectionBodyEl.classList.contains('hidden'));
          break;
        case 'reset-camera-speeds': {
          const defaults = this.cameraSettingsStore.resetDefaults();
          this.viewport.setCameraSettings(defaults);
          this.syncCameraSettingsInputs();
          this.showToast('Velocidades de cámara y zoom restauradas');
          break;
        }
        case 'fullscreen':
          void toggleFullscreen(document.documentElement, document, false);
          break;
        case 'world-map':
          void this.worldMapModal.toggle();
          break;
        case 'toggle-profile':
          this.hideInteractionMenu();
          this.profileDrawer.toggle();
          break;
        case 'pause':
          this.togglePause();
          break;
        case 'resume':
          this.setPaused(false);
          break;
        case 'reset-camera':
          this.viewport.resetCamera();
          this.showToast('Cámara restablecida (45° · 125%)');
          break;
        case 'exit-title':
          this.onExitToTitle();
          break;
      }
    });

    this.mapSelectEl.addEventListener('change', () => {
      void this.handleMapSwitch(this.mapSelectEl.value);
    });

    this.nameplateToggleEl?.addEventListener('change', () => {
      const show = Boolean(this.nameplateToggleEl?.checked);
      this.worldUiSettingsStore.setShowPlayerNameplate(show);
      this.viewport.setNameplateVisible(show);
    });

    const handleSliderInput = (): void => {
      const updated = this.cameraSettingsStore.update({
        rotationSpeed: Number(this.rotSpeedInputEl.value),
        panSpeed: Number(this.panSpeedInputEl.value),
        zoomSpeed: Number(this.zoomSpeedInputEl.value),
      });
      this.viewport.setCameraSettings(updated);
      this.syncCameraSettingsInputs();
    };

    this.rotSpeedInputEl.addEventListener('input', handleSliderInput);
    this.panSpeedInputEl.addEventListener('input', handleSliderInput);
    this.zoomSpeedInputEl.addEventListener('input', handleSliderInput);
  }

  private setCameraSectionOpen(open: boolean): void {
    this.cameraSectionBodyEl.classList.toggle('hidden', !open);
    this.cameraSectionToggleEl.classList.toggle('is-open', open);
    this.cameraSectionToggleEl.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  private syncCameraSettingsInputs(): void {
    const settings = this.cameraSettingsStore.getSettings();
    this.rotSpeedInputEl.value = settings.rotationSpeed.toFixed(1);
    this.rotSpeedValueEl.textContent = `${settings.rotationSpeed.toFixed(1)}×`;
    this.panSpeedInputEl.value = settings.panSpeed.toFixed(1);
    this.panSpeedValueEl.textContent = `${settings.panSpeed.toFixed(1)}×`;
    this.zoomSpeedInputEl.value = settings.zoomSpeed.toFixed(1);
    this.zoomSpeedValueEl.textContent = `${settings.zoomSpeed.toFixed(1)}×`;
  }

  private setupFullscreenButton(): () => void {
    const btn = this.fullscreenBtnEl;
    if (!btn) return () => {};
    if (!isFullscreenSupported()) {
      btn.classList.add('hidden');
      return () => {};
    }

    const sync = (active: boolean): void => {
      btn.classList.toggle('is-active', active);
      btn.title = active ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)';
      btn.setAttribute(
        'aria-label',
        active ? 'Salir de pantalla completa' : 'Activar pantalla completa'
      );
    };

    sync(isFullscreenActive());
    return onFullscreenChange(sync);
  }

  private syncMapSelectOptions(): void {
    const optionsHtml: string[] = [];

    for (const entry of this.availableMaps) {
      const selected = entry.filename === this.activeFilename ? ' selected' : '';
      optionsHtml.push(
        `<option value="${escapeHtml(entry.filename)}"${selected}>${escapeHtml(entry.name)} (${entry.width}×${entry.height})</option>`
      );
    }

    const starterSelected = this.activeFilename === '__starter__' ? ' selected' : '';
    optionsHtml.push(
      `<option value="__starter__"${starterSelected}>Parcela Inicial del Valle (base integrada)</option>`
    );

    this.mapSelectEl.innerHTML = optionsHtml.join('');
  }

  private async handleMapSwitch(selectedValue: string): Promise<void> {
    if (this.isSwitchingMap || this.disposed) return;
    this.isSwitchingMap = true;
    this.mapSelectEl.disabled = true;

    try {
      if (selectedValue === '__starter__') {
        const starterMap = createStarterValleyMap();
        this.activeFilename = '__starter__';
        this.viewport.setMap(starterMap);
        this.updateMapHeader(starterMap.name, starterMap.width, starterMap.height);
        this.setPaused(false);
        this.showToast(`Cargado: ${starterMap.name}`);
        return;
      }

      const result = await loadWorldMap({ filename: selectedValue });
      if (this.disposed) return;

      this.availableMaps = result.availableMaps;
      this.activeFilename = result.filename ?? '__starter__';
      this.viewport.setMap(result.map);
      this.updateMapHeader(result.map.name, result.map.width, result.map.height);
      this.syncMapSelectOptions();
      this.setPaused(false);
      this.showToast(result.warning ?? `Cargado: ${result.map.name}`);
    } finally {
      this.isSwitchingMap = false;
      this.mapSelectEl.disabled = false;
    }
  }

  private updateMapHeader(name: string, width: number, height: number): void {
    this.mapNameEl.textContent = name;
    this.mapSubEl.textContent = `${width}×${height} tiles · Valle al Atardecer`;
    this.pauseSubtitleEl.textContent = name;
  }

  private togglePause(): void {
    this.setPaused(!this.viewport.isPaused());
  }

  private showPlayerContextMenu(event: { clientX: number; clientY: number }): void {
    this.activeInteractionMenu = null;
    const profile = this.characterProfile;
    const title = profile ? `${profile.name}` : 'Mi Personaje';

    const playerActions: ReadonlyArray<{
      id: string;
      icon: string;
      label: string;
      primary?: boolean;
    }> = [
      { id: 'open-profile', icon: '✦', label: 'Mi Perfil', primary: true },
      { id: 'open-bag', icon: '🎒', label: 'Abrir Bolsa' },
      { id: 'open-activities', icon: '📊', label: 'Actividades y Bonus' },
      { id: 'emote-whistle', icon: '♪', label: 'Silbar melodía' },
      { id: 'emote-play', icon: '✿', label: 'Jugar / Distraerse' },
      { id: 'emote-sleep', icon: '💤', label: 'Dormitar' },
    ];

    const actionsHtml = playerActions
      .map(
        (action) => `
          <button
            type="button"
            class="world-context-item${action.primary ? ' is-primary' : ''}"
            data-player-action-id="${action.id}"
            role="menuitem"
          >
            <span class="world-context-item-icon" aria-hidden="true">${action.icon}</span>
            <span>${escapeHtml(action.label)}</span>
          </button>
        `
      )
      .join('');

    this.contextMenuEl.innerHTML = `
      <div class="world-context-header">
        <span aria-hidden="true">🐾</span>
        <span class="world-context-title">${escapeHtml(title)}</span>
      </div>
      <div class="world-context-list">${actionsHtml}</div>
    `;

    this.positionAndShowContextMenu(event.clientX, event.clientY);
  }

  private handlePlayerActionClick(actionId: string): void {
    this.hideInteractionMenu();
    switch (actionId) {
      case 'open-profile':
        this.profileDrawer.open({ tab: 'equipment' });
        break;
      case 'open-bag':
        this.profileDrawer.open({ tab: 'equipment', openBag: true });
        break;
      case 'open-activities':
        this.profileDrawer.open({ tab: 'activities', openBag: false });
        break;
      case 'emote-whistle':
      case 'emote-play':
      case 'emote-sleep': {
        const emote = actionId.replace('emote-', '') as ActiveIdleEmoteKind;
        this.viewport.playIdleEmote(emote);
        break;
      }
    }
  }

  private positionAndShowContextMenu(clientX: number, clientY: number): void {
    this.contextMenuEl.classList.remove('hidden');

    const stageRect = this.root.getBoundingClientRect();
    const menuWidth = this.contextMenuEl.offsetWidth || 210;
    const menuHeight = this.contextMenuEl.offsetHeight || 150;
    const margin = 12;

    let left = clientX - stageRect.left + 12;
    let top = clientY - stageRect.top - 12;

    if (left + menuWidth + margin > stageRect.width) {
      left = Math.max(margin, clientX - stageRect.left - menuWidth - 12);
    }
    if (top + menuHeight + margin > stageRect.height) {
      top = Math.max(margin, stageRect.height - menuHeight - margin);
    }
    top = Math.max(margin, top);

    this.contextMenuEl.style.left = `${Math.round(left)}px`;
    this.contextMenuEl.style.top = `${Math.round(top)}px`;
  }

  private showInteractionMenu(event: WorldObjectInteractEvent): void {
    this.activeInteractionMenu = event.menu;
    const actionsHtml = event.menu.actions
      .map(
        (action) => `
          <button
            type="button"
            class="world-context-item${action.kind === 'walk-here' ? ' is-primary' : ''}"
            data-object-action-id="${escapeHtml(action.id)}"
            role="menuitem"
          >
            <span class="world-context-item-icon" aria-hidden="true">${escapeHtml(action.icon)}</span>
            <span>${escapeHtml(action.label)}</span>
          </button>
        `
      )
      .join('');

    this.contextMenuEl.innerHTML = `
      <div class="world-context-header">
        <span aria-hidden="true">${escapeHtml(event.menu.icon)}</span>
        <span class="world-context-title">${escapeHtml(event.menu.title)}</span>
      </div>
      <div class="world-context-list">${actionsHtml}</div>
    `;

    this.positionAndShowContextMenu(event.clientX, event.clientY);
  }

  private hideInteractionMenu(): void {
    if (!this.activeInteractionMenu && this.contextMenuEl.classList.contains('hidden')) return;
    this.activeInteractionMenu = null;
    this.contextMenuEl.classList.add('hidden');
    this.contextMenuEl.innerHTML = '';
  }

  private handleObjectActionClick(actionId: string): void {
    const menu = this.activeInteractionMenu;
    if (!menu) return;
    const action = menu.actions.find((a) => a.id === actionId);
    this.hideInteractionMenu();
    if (!action) return;

    if (action.kind === 'walk-here') {
      this.viewport.walkToObject(menu.object);
      return;
    }

    this.showToast(action.placeholderMessage ?? `${action.label} · Próximamente`);
  }

  private readonly handleGlobalKeyDown = (event: KeyboardEvent): void => {
    if (this.disposed) return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
    ) {
      return;
    }
    if (event.key.toLowerCase() === 'm' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      void this.worldMapModal.toggle();
    }
  };

  private setPaused(paused: boolean): void {
    this.viewport.setPaused(paused);
    if (paused) {
      this.hideInteractionMenu();
      this.profileDrawer.close();
      this.joystickController.reset();
    }
    this.pauseBackdropEl.classList.toggle('hidden', !paused);
  }

  private showToast(message: string, tone: 'info' | 'warning' = 'info'): void {
    this.toastEl.textContent = tone === 'warning' ? `⚠ ${message}` : message;
    this.toastEl.classList.toggle('is-warning', tone === 'warning');
    this.toastEl.classList.add('is-visible');
    if (this.toastTimeout !== undefined) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, tone === 'warning' ? 3800 : 3200);
  }

  private requireElement<T extends Element>(selector: string): T {
    const el = this.root.querySelector<T>(selector);
    if (!el) {
      throw new Error(`No se encontró el elemento del HUD jugable: ${selector}`);
    }
    return el;
  }
}
