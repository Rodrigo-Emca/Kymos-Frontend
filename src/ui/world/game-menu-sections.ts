import {
  CHARACTER_STAT_LIST,
  EQUIPMENT_EXTRA_STAT_MAX,
  EQUIPMENT_SLOTS,
  NATURAL_STAT_MAX,
  TOTAL_STAT_DISPLAY_MAX,
  computeActivityBonuses,
  computeEffectiveStats,
  formatItemModifiersSummary,
  getBagCapacity,
  getGenderLabel,
  type EquipmentSlotId,
  type PlayerCharacterProfile,
  type PlayerEquipmentState,
} from '../../core/characters';
import {
  MAX_CAMERA_SPEED,
  MIN_CAMERA_SPEED,
  type WorldCameraSettings,
} from '../../core/services/camera-settings';
import type { AudioSettings } from '../../core/services/audio-settings';
import {
  GAME_MENU_SECTIONS,
  type GameMenuSectionId,
  type GuideProgressSnapshot,
  type PublishedMapEntry,
} from '../../core/world';

export type InventoryFilter = 'all' | 'equipment' | 'misc';

export interface GameMenuRenderContext {
  profile: PlayerCharacterProfile;
  equipment: PlayerEquipmentState;
  progress: GuideProgressSnapshot;
  inventoryFilter: InventoryFilter;
  selectedMailId: string;
  readMailIds: ReadonlySet<string>;
  activeMapName: string;
  activeFilename: string;
  availableMaps: readonly PublishedMapEntry[];
  showNameplate: boolean;
  cameraAngleDeg: number;
  cameraZoomPercent: number;
  cameraSettings: WorldCameraSettings;
  audioSettings: AudioSettings;
  exitLabel: string;
}

export function escapeMenuHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Portada radial estilo libro antiguo de cuero (inspirada en Hogwarts Legacy en clave Soft Pixel Art Kymos).
 */
export function renderGameMenuHub(ctx: GameMenuRenderContext): string {
  const unreadMailCount = ctx.progress.letters.filter((l) => !ctx.readMailIds.has(l.id)).length;
  const openQuestsCount = ctx.progress.quests.filter((q) => !q.completed).length;

  const renderDiamond = (sectionId: GameMenuSectionId): string => {
    const meta = GAME_MENU_SECTIONS.find((s) => s.id === sectionId)!;
    const isBottom = meta.hubSlot === 'bottom';
    const isLeft = meta.hubSlot.startsWith('left-');

    let badgeHtml = '';
    if (sectionId === 'desafios') {
      badgeHtml = `<span class="gmenu-diamond-pct">${ctx.progress.challengesPercent}%</span>`;
    } else if (sectionId === 'correo' && unreadMailCount > 0) {
      badgeHtml = `<span class="gmenu-diamond-alert" title="${unreadMailCount} carta(s) sin leer">!</span>`;
    } else if (sectionId === 'misiones' && openQuestsCount > 0) {
      badgeHtml = `<span class="gmenu-diamond-alert" title="${openQuestsCount} misión(es) activas">!</span>`;
    }

    const subtitleText =
      sectionId === 'mapa'
        ? `${ctx.progress.discoveredSettlements} descubiertos · ${ctx.progress.customMarkersCount}/25 marcas`
        : sectionId === 'inventario'
          ? `${ctx.progress.bagItemsCount}/${getBagCapacity(ctx.equipment)} huecos`
          : sectionId === 'correo'
            ? unreadMailCount > 0
              ? `${unreadMailCount} sin leer`
              : 'Todo leído'
            : meta.subtitle;

    const labelBlock = `
      <span class="gmenu-hub-label-wrap ${isLeft ? 'is-left' : isBottom ? 'is-bottom' : 'is-right'}">
        <span class="gmenu-hub-label-line" aria-hidden="true"></span>
        <span class="gmenu-hub-label-texts">
          <strong class="gmenu-hub-label-title">
            ${escapeMenuHtml(meta.shortLabel.toUpperCase())}
            ${meta.shortcutHint ? `<kbd>${meta.shortcutHint}</kbd>` : ''}
          </strong>
          <small class="gmenu-hub-label-sub">${escapeMenuHtml(subtitleText)}</small>
        </span>
      </span>
    `;

    return `
      <button
        type="button"
        class="gmenu-hub-node gmenu-slot-${meta.hubSlot}"
        data-gmenu-open="${meta.id}"
        style="--node-accent: ${meta.accent};"
        title="${escapeMenuHtml(`${meta.label} — ${meta.subtitle}`)}"
      >
        ${isLeft ? labelBlock : ''}
        <span class="gmenu-diamond-frame">
          <span class="gmenu-diamond-inner">
            <span class="gmenu-diamond-icon" aria-hidden="true">${meta.icon}</span>
            ${badgeHtml}
          </span>
        </span>
        ${!isLeft ? labelBlock : ''}
      </button>
    `;
  };

  return `
    <div class="gmenu-hub-stage">
      <div class="gmenu-hub-book-cover" role="navigation" aria-label="Portada de la Guía del Viajero">
        <div class="gmenu-book-rays" aria-hidden="true"></div>
        <div class="gmenu-book-spine" aria-hidden="true"></div>
        <div class="gmenu-book-clasp" aria-hidden="true"></div>

        <!-- Placa superior de Viajero / Nivel -->
        <div class="gmenu-hub-crest-top">
          <span class="gmenu-hub-crest-kicker">GUÍA DEL VIAJERO</span>
          <div class="gmenu-hub-level-hex" title="${escapeMenuHtml(`${ctx.profile.name} · ${ctx.profile.latinSpeciesName}`)}">
            <img
              class="gmenu-hub-level-portrait"
              src="${escapeMenuHtml(ctx.profile.portraitUrl)}"
              alt="${escapeMenuHtml(ctx.profile.latinSpeciesName)}"
              width="52"
              height="52"
              draggable="false"
            />
            <span class="gmenu-hub-level-badge">Nv. 1</span>
          </div>
          <div class="gmenu-hub-traveler-caption">
            <strong>${escapeMenuHtml(ctx.profile.name)}</strong>
            <span>${escapeMenuHtml(ctx.profile.latinSpeciesName)}</span>
          </div>
        </div>

        <!-- Medallón central grabado en el cuero del libro -->
        <div class="gmenu-hub-center-seal" aria-hidden="true">
          <div class="gmenu-hub-seal-ring">
            <svg viewBox="0 0 24 24" width="52" height="52" shape-rendering="crispEdges">
              <rect x="10" y="2" width="4" height="2" fill="#f3c784" />
              <rect x="8" y="4" width="8" height="2" fill="#b77e4b" />
              <rect x="7" y="6" width="10" height="10" rx="1" fill="#2d1a14" />
              <rect x="9" y="7" width="6" height="8" fill="#ffd88a" />
              <rect x="11" y="9" width="2" height="4" fill="#fff8ea" />
              <rect x="6" y="16" width="12" height="2" fill="#b77e4b" />
              <rect x="8" y="18" width="8" height="2" fill="#2d1a14" />
            </svg>
            <span class="gmenu-hub-seal-word">KYMOS</span>
          </div>
        </div>

        <!-- 9 nodos radiales en rombo -->
        <div class="gmenu-hub-nodes-layer">
          ${renderDiamond('equipo')}
          ${renderDiamond('inventario')}
          ${renderDiamond('actividades')}
          ${renderDiamond('colecciones')}
          ${renderDiamond('desafios')}
          ${renderDiamond('mapa')}
          ${renderDiamond('misiones')}
          ${renderDiamond('correo')}
          ${renderDiamond('ajustes')}
        </div>
      </div>

      <footer class="gmenu-hub-footer">
        <span class="gmenu-hub-hint">
          Elige un capítulo del libro · <kbd>M</kbd> Mapa directo · <kbd>Esc</kbd> Volver al valle
        </span>
        <button type="button" class="gmenu-pill-btn gmenu-pill-primary" data-gmenu-action="close">
          ✦ Continuar viaje
        </button>
      </footer>
    </div>
  `;
}

/**
 * Barra superior del libro abierto (inspirada en Hogwarts Legacy: [Portada] [Q] 9 pestañas [E] [✕]).
 */
export function renderGameMenuTopbar(activeSection: GameMenuSectionId): string {
  const tabsHtml = GAME_MENU_SECTIONS.map(
    (sec) => `
      <button
        type="button"
        role="tab"
        class="gmenu-top-tab ${sec.id === activeSection ? 'is-active' : ''}"
        aria-selected="${sec.id === activeSection ? 'true' : 'false'}"
        data-gmenu-tab="${sec.id}"
        title="${escapeMenuHtml(sec.label)}"
      >
        <span class="gmenu-top-tab-icon" aria-hidden="true">${sec.icon}</span>
        <span>${escapeMenuHtml(sec.shortLabel.toUpperCase())}</span>
      </button>
    `
  ).join('');

  return `
    <header class="gmenu-topbar">
      <div class="gmenu-topbar-left">
        <button
          type="button"
          class="gmenu-top-nav-btn"
          data-gmenu-action="go-hub"
          title="Volver a la portada del libro"
        >
          📖 Portada
        </button>
        <button
          type="button"
          class="gmenu-keycap-btn"
          data-gmenu-action="prev-tab"
          title="Sección anterior (Q)"
          aria-label="Sección anterior"
        >Q</button>
      </div>

      <nav class="gmenu-top-tabs" role="tablist" aria-label="Secciones de la Guía del Viajero">
        ${tabsHtml}
      </nav>

      <div class="gmenu-topbar-right">
        <button
          type="button"
          class="gmenu-keycap-btn"
          data-gmenu-action="next-tab"
          title="Sección siguiente (E)"
          aria-label="Sección siguiente"
        >E</button>
        <button
          type="button"
          class="gmenu-top-close-btn"
          data-gmenu-action="close"
          title="Volver al valle (Esc)"
          aria-label="Cerrar Guía del Viajero"
        >✕</button>
      </div>
    </header>
  `;
}

export function renderEquipmentPage(ctx: GameMenuRenderContext): string {
  const effective = computeEffectiveStats(ctx.profile.baseStats, ctx.equipment);
  const bagCap = getBagCapacity(ctx.equipment);
  const bagCount = ctx.equipment.bagItems.length;
  const dividerPct = (NATURAL_STAT_MAX / TOTAL_STAT_DISPLAY_MAX) * 100;

  const renderSlot = (slotId: EquipmentSlotId): string => {
    const slotMeta = EQUIPMENT_SLOTS.find((s) => s.id === slotId)!;
    const item = ctx.equipment.equipped[slotMeta.id];
    const modSummary = item ? formatItemModifiersSummary(item.statModifiers) : 'Ranura vacía';
    return `
      <button
        type="button"
        class="gmenu-gear-slot ${item ? 'is-filled' : 'is-empty'} ${item?.locked ? 'is-locked' : ''}"
        data-gmenu-unequip="${slotMeta.id}"
        title="${escapeMenuHtml(
          item
            ? `${item.name} — ${modSummary}${item.locked ? '' : ' · Clic para devolver a la bolsa'}`
            : `${slotMeta.label}: vacío`
        )}"
      >
        <span class="gmenu-gear-slot-kicker">${escapeMenuHtml(slotMeta.label)}</span>
        <span class="gmenu-gear-slot-icon" aria-hidden="true">${item ? item.icon : slotMeta.icon}</span>
        <strong class="gmenu-gear-slot-name">${item ? escapeMenuHtml(item.name) : 'Vacío'}</strong>
        <small class="gmenu-gear-slot-mod">${item ? escapeMenuHtml(modSummary) : 'Sin equipar'}</small>
      </button>
    `;
  };

  const statsHtml = CHARACTER_STAT_LIST.map((meta) => {
    const info = effective[meta.key];
    const basePct = (Math.min(info.base, info.total) / TOTAL_STAT_DISPLAY_MAX) * 100;
    const totalPct = (info.total / TOTAL_STAT_DISPLAY_MAX) * 100;
    const bonusWidth = Math.max(0, totalPct - basePct);
    const deltaHtml =
      info.bonus > 0
        ? `<span class="gmenu-stat-delta is-pos">+${info.bonus}</span>`
        : info.bonus < 0
          ? `<span class="gmenu-stat-delta is-neg">${info.bonus}</span>`
          : '';
    return `
      <div class="gmenu-stat-row" title="${escapeMenuHtml(`${meta.label}: ${meta.description}`)}">
        <div class="gmenu-stat-head">
          <span class="gmenu-stat-name"><strong>${escapeMenuHtml(meta.label)}</strong> <em>${escapeMenuHtml(meta.shortLabel)}</em></span>
          <span class="gmenu-stat-nums"><strong>${info.total}</strong>${deltaHtml}</span>
        </div>
        <div class="gmenu-stat-track">
          <div class="gmenu-stat-fill-base" style="width:${basePct}%"></div>
          ${
            bonusWidth > 0
              ? `<div class="gmenu-stat-fill-bonus" style="left:${basePct}%;width:${bonusWidth}%"></div>`
              : ''
          }
          <span class="gmenu-stat-cap" style="left:${dividerPct}%"></span>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="gmenu-spread">
      <section class="gmenu-page">
        <div class="gmenu-page-head">
          <div>
            <span class="gmenu-page-kicker">PERFIL DEL VIAJERO</span>
            <h2>${escapeMenuHtml(ctx.profile.name)}</h2>
            <p class="gmenu-page-sub">${escapeMenuHtml(ctx.profile.latinSpeciesName)} · ${escapeMenuHtml(ctx.profile.commonSpeciesName)} · ${escapeMenuHtml(getGenderLabel(ctx.profile.gender))}</p>
          </div>
          <button type="button" class="gmenu-parchment-btn" data-gmenu-open="inventario">
            🎒 Abrir Bolsa (${bagCount}/${bagCap})
          </button>
        </div>

        <div class="gmenu-paperdoll-layout">
          <div class="gmenu-gear-col">
            ${renderSlot('head')}
            ${renderSlot('body')}
            ${renderSlot('feet')}
          </div>
          <div class="gmenu-portrait-pedestal">
            <img
              src="${escapeMenuHtml(ctx.profile.portraitUrl)}"
              alt="${escapeMenuHtml(ctx.profile.latinSpeciesName)}"
              width="148"
              height="148"
              draggable="false"
            />
            <span class="gmenu-pedestal-caption">Clic en una ranura para devolver a la bolsa</span>
          </div>
          <div class="gmenu-gear-col">
            ${renderSlot('hand')}
            ${renderSlot('accessory')}
            ${renderSlot('bag')}
          </div>
        </div>
      </section>

      <section class="gmenu-page">
        <div class="gmenu-page-head">
          <div>
            <span class="gmenu-page-kicker">ATRIBUTOS EFECTIVOS</span>
            <h2>Estadísticas</h2>
            <p class="gmenu-page-sub">Escala 0–${NATURAL_STAT_MAX} natural + hasta +${EQUIPMENT_EXTRA_STAT_MAX} extra por equipamiento</p>
          </div>
          <button type="button" class="gmenu-parchment-btn" data-gmenu-open="actividades">
            🌿 Ver Bonus
          </button>
        </div>

        <div class="gmenu-stats-list">${statsHtml}</div>
      </section>
    </div>
  `;
}

export function renderInventoryPage(ctx: GameMenuRenderContext): string {
  const bagCap = getBagCapacity(ctx.equipment);
  const bagCount = ctx.equipment.bagItems.length;
  const bagName = ctx.equipment.equipped.bag?.name ?? 'Bolsa de Viajero';

  const indexedItems = ctx.equipment.bagItems
    .map((item, idx) => ({ item, idx }))
    .filter(({ item }) => {
      if (ctx.inventoryFilter === 'equipment') {
        return item.category === 'equipment' && Boolean(item.slot);
      }
      if (ctx.inventoryFilter === 'misc') {
        return !(item.category === 'equipment' && Boolean(item.slot));
      }
      return true;
    });

  const cardsHtml =
    indexedItems.length === 0
      ? `<div class="gmenu-empty-note">No hay objetos en esta categoría dentro de tu bolsa.</div>`
      : indexedItems
          .map(({ item, idx }) => {
            const isEquipable = item.category === 'equipment' && Boolean(item.slot);
            const mods = formatItemModifiersSummary(item.statModifiers);
            return `
              <button
                type="button"
                class="gmenu-inv-card ${isEquipable ? 'is-equipable' : 'is-misc'}"
                data-gmenu-equip-idx="${idx}"
                title="${escapeMenuHtml(`${item.name}: ${item.description}`)}"
              >
                <span class="gmenu-inv-icon" aria-hidden="true">${item.icon}</span>
                <div class="gmenu-inv-meta">
                  <strong>${escapeMenuHtml(item.name)}</strong>
                  <p>${escapeMenuHtml(item.description)}</p>
                  <small>${isEquipable ? escapeMenuHtml(mods) : 'Objeto de recolección / viaje'}</small>
                </div>
                <span class="gmenu-inv-action-tag">${isEquipable ? 'Equipar' : 'Guardar'}</span>
              </button>
            `;
          })
          .join('');

  return `
    <div class="gmenu-single-book">
      <div class="gmenu-page-head">
        <div>
          <span class="gmenu-page-kicker">INVENTARIO DEL VIAJERO</span>
          <h2>🎒 ${escapeMenuHtml(bagName)}</h2>
          <p class="gmenu-page-sub">${bagCount} de ${bagCap} huecos ocupados · Haz clic en cualquier prenda o herramienta para equiparla al instante.</p>
        </div>
        <div class="gmenu-filter-pills" role="group" aria-label="Filtrar inventario">
          <button type="button" class="gmenu-filter-pill ${ctx.inventoryFilter === 'all' ? 'is-active' : ''}" data-gmenu-inv-filter="all">Todos (${bagCount})</button>
          <button type="button" class="gmenu-filter-pill ${ctx.inventoryFilter === 'equipment' ? 'is-active' : ''}" data-gmenu-inv-filter="equipment">Equipo</button>
          <button type="button" class="gmenu-filter-pill ${ctx.inventoryFilter === 'misc' ? 'is-active' : ''}" data-gmenu-inv-filter="misc">Recolección</button>
        </div>
      </div>

      <div class="gmenu-inv-grid">${cardsHtml}</div>
    </div>
  `;
}

export function renderActivitiesPage(ctx: GameMenuRenderContext): string {
  const effective = computeEffectiveStats(ctx.profile.baseStats, ctx.equipment);
  const groups = computeActivityBonuses(effective);
  const accents = ['#4f6d9a', '#b8763e', '#7b548f', '#4e8078', '#688a4f'];

  const cardsHtml = groups
    .map((group, index) => {
      const accent = accents[index % accents.length];
      const boostedCount = group.items.filter((i) => i.isBoosted).length;
      const rowsHtml = group.items
        .map(
          (item) => `
            <div class="gmenu-tarot-row ${item.isBoosted ? 'is-boosted' : ''}" title="${escapeMenuHtml(item.detail)}">
              <span>${escapeMenuHtml(item.label)} <em>${escapeMenuHtml(item.statShortLabel)}</em></span>
              <strong>${escapeMenuHtml(item.valueText)}</strong>
            </div>
          `
        )
        .join('');

      return `
        <article class="gmenu-tarot-card" style="--tarot-accent: ${accent};">
          <div class="gmenu-tarot-banner">
            <span class="gmenu-tarot-icon" aria-hidden="true">${group.icon}</span>
            <h3>${escapeMenuHtml(group.title.toUpperCase())}</h3>
            <span class="gmenu-tarot-count">${boostedCount} / ${group.items.length} potenciados</span>
          </div>
          <div class="gmenu-tarot-body">${rowsHtml}</div>
        </article>
      `;
    })
    .join('');

  return `
    <div class="gmenu-dark-book-stage">
      <div class="gmenu-dark-book-head">
        <div>
          <span class="gmenu-page-kicker is-gold">OFICIOS Y TALENTOS DEL VIAJERO</span>
          <h2>Actividades y Bonus en Vivo</h2>
          <p>Derivados de tus atributos base y tu equipamiento actual. Equipa mejoras para potenciar cada especialidad.</p>
        </div>
        <button type="button" class="gmenu-pill-btn" data-gmenu-open="equipo">⚔️ Ajustar Equipo</button>
      </div>
      <div class="gmenu-tarot-grid">${cardsHtml}</div>
    </div>
  `;
}

export function renderCollectionsPage(ctx: GameMenuRenderContext): string {
  const cardsHtml = ctx.progress.collections
    .map((card) => {
      const pct = Math.min(100, Math.round((card.discovered / Math.max(1, card.total)) * 100));
      return `
        <article class="gmenu-tarot-card gmenu-collection-card" style="--tarot-accent: ${card.accent};">
          <div class="gmenu-tarot-banner">
            <span class="gmenu-tarot-icon" aria-hidden="true">${card.icon}</span>
            <h3>${escapeMenuHtml(card.title.toUpperCase())}</h3>
            <span class="gmenu-tarot-count">${card.discovered} / ${card.total}</span>
          </div>
          <div class="gmenu-tarot-body">
            <p class="gmenu-collection-detail">${escapeMenuHtml(card.detail)}</p>
            <div class="gmenu-progress-bar">
              <div class="gmenu-progress-fill" style="width: ${pct}%"></div>
            </div>
            <span class="gmenu-collection-pct">${pct}% registrado</span>
          </div>
        </article>
      `;
    })
    .join('');

  return `
    <div class="gmenu-dark-book-stage">
      <div class="gmenu-dark-book-head">
        <div>
          <span class="gmenu-page-kicker is-gold">COMPENDIO DE KYMOS</span>
          <h2>Colecciones del Valle</h2>
          <p>Registro vivo de tierras exploradas, linajes híbridos, flora recolectada y apuntes en tu atlas.</p>
        </div>
        <button type="button" class="gmenu-pill-btn" data-gmenu-open="mapa">🗺 Abrir Mapa</button>
      </div>
      <div class="gmenu-tarot-grid gmenu-tarot-grid-4">${cardsHtml}</div>
    </div>
  `;
}

export function renderChallengesPage(ctx: GameMenuRenderContext): string {
  const listHtml = ctx.progress.challenges
    .map((ch) => {
      const pct = Math.min(100, Math.round((ch.current / Math.max(1, ch.target)) * 100));
      return `
        <article class="gmenu-challenge-card ${ch.completed ? 'is-complete' : ''}">
          <span class="gmenu-challenge-icon" aria-hidden="true">${ch.icon}</span>
          <div class="gmenu-challenge-main">
            <div class="gmenu-challenge-head">
              <strong>${escapeMenuHtml(ch.title)}</strong>
              <span class="gmenu-challenge-cat">${escapeMenuHtml(ch.category)}</span>
            </div>
            <p>${escapeMenuHtml(ch.description)}</p>
            <div class="gmenu-progress-bar is-parchment">
              <div class="gmenu-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <span class="gmenu-challenge-score">${ch.current}/${ch.target}</span>
        </article>
      `;
    })
    .join('');

  return `
    <div class="gmenu-single-book">
      <div class="gmenu-page-head">
        <div>
          <span class="gmenu-page-kicker">DESAFÍOS DEL VIAJERO</span>
          <h2>✦ Progreso Global · ${ctx.progress.challengesPercent}%</h2>
          <p class="gmenu-page-sub">Hitos de exploración, equipamiento y cartografía registrados en tu estancia por el valle.</p>
        </div>
      </div>
      <div class="gmenu-challenges-list">${listHtml}</div>
    </div>
  `;
}

export function renderQuestsPage(ctx: GameMenuRenderContext): string {
  const questsHtml = ctx.progress.quests
    .map(
      (q) => `
        <article class="gmenu-quest-card ${q.completed ? 'is-complete' : ''}">
          <div class="gmenu-quest-top">
            <span class="gmenu-quest-badge is-${q.kind}">${q.kind === 'principal' ? '✦ Historia' : '📜 Encargo'}</span>
            <span class="gmenu-quest-status">${q.completed ? '✓ Completada' : escapeMenuHtml(q.progressText)}</span>
          </div>
          <h3>${escapeMenuHtml(q.title)}</h3>
          <p class="gmenu-quest-meta">${escapeMenuHtml(q.giver)} · ${escapeMenuHtml(q.location)}</p>
          <p class="gmenu-quest-summary">${escapeMenuHtml(q.summary)}</p>
          <div class="gmenu-quest-objective">
            <strong>Objetivo:</strong> ${escapeMenuHtml(q.objective)}
          </div>
        </article>
      `
    )
    .join('');

  return `
    <div class="gmenu-single-book">
      <div class="gmenu-page-head">
        <div>
          <span class="gmenu-page-kicker">DIARIO DE AVENTURAS</span>
          <h2>📜 Libro de Misiones</h2>
          <p class="gmenu-page-sub">Tus encargos actuales y notas literarias del valle de Kymos.</p>
        </div>
        <button type="button" class="gmenu-parchment-btn" data-gmenu-open="mapa">🗺 Ver en el Mapa</button>
      </div>
      <div class="gmenu-quests-grid">${questsHtml}</div>
    </div>
  `;
}

export function renderMailPage(ctx: GameMenuRenderContext): string {
  const activeLetter =
    ctx.progress.letters.find((l) => l.id === ctx.selectedMailId) ?? ctx.progress.letters[0];

  const listHtml = ctx.progress.letters
    .map((letter) => {
      const isUnread = !ctx.readMailIds.has(letter.id);
      const isSelected = activeLetter?.id === letter.id;
      return `
        <button
          type="button"
          class="gmenu-mail-item ${isSelected ? 'is-selected' : ''} ${isUnread ? 'is-unread' : ''}"
          data-gmenu-select-mail="${letter.id}"
        >
          <span class="gmenu-mail-seal" aria-hidden="true">${letter.sealIcon}</span>
          <div class="gmenu-mail-item-meta">
            <strong>${escapeMenuHtml(letter.subject)}</strong>
            <span>${escapeMenuHtml(letter.sender)} · ${escapeMenuHtml(letter.dateLabel)}</span>
          </div>
          ${isUnread ? '<span class="gmenu-mail-dot" title="Sin leer"></span>' : ''}
        </button>
      `;
    })
    .join('');

  const letterBodyHtml = activeLetter
    ? `
      <div class="gmenu-letter-sheet">
        <header class="gmenu-letter-head">
          <div>
            <span class="gmenu-page-kicker">${escapeMenuHtml(activeLetter.senderRole.toUpperCase())}</span>
            <h3>${escapeMenuHtml(activeLetter.subject)}</h3>
            <p class="gmenu-letter-meta">De: <strong>${escapeMenuHtml(activeLetter.sender)}</strong> · ${escapeMenuHtml(activeLetter.dateLabel)}</p>
          </div>
          <span class="gmenu-wax-seal" aria-hidden="true">${activeLetter.sealIcon}</span>
        </header>
        <div class="gmenu-letter-body">
          ${activeLetter.bodyParagraphs.map((p) => `<p>${escapeMenuHtml(p)}</p>`).join('')}
        </div>
      </div>
    `
    : `<div class="gmenu-empty-note">No hay cartas en tu buzón todavía.</div>`;

  return `
    <div class="gmenu-spread">
      <section class="gmenu-page">
        <div class="gmenu-page-head">
          <div>
            <span class="gmenu-page-kicker">CORREO DEL VALLE</span>
            <h2>✉️ Correspondencia</h2>
            <p class="gmenu-page-sub">Cartas de vecinos, gremios y viajeros de Kymos.</p>
          </div>
        </div>
        <div class="gmenu-mail-list">${listHtml}</div>
      </section>
      <section class="gmenu-page">${letterBodyHtml}</section>
    </div>
  `;
}

export function renderSettingsPage(ctx: GameMenuRenderContext): string {
  const mapOptionsHtml = [
    ...ctx.availableMaps.map((entry) => {
      const selected = entry.filename === ctx.activeFilename ? ' selected' : '';
      return `<option value="${escapeMenuHtml(entry.filename)}"${selected}>${escapeMenuHtml(entry.name)} (${entry.width}×${entry.height})</option>`;
    }),
    `<option value="__starter__"${ctx.activeFilename === '__starter__' ? ' selected' : ''}>Parcela Inicial del Valle (base integrada)</option>`,
  ].join('');

  return `
    <div class="gmenu-spread">
      <section class="gmenu-page">
        <div class="gmenu-page-head">
          <div>
            <span class="gmenu-page-kicker">PARTIDA Y ESCENARIO</span>
            <h2>⚙ Viaje y Preferencias</h2>
            <p class="gmenu-page-sub">Escenario actual: <strong>${escapeMenuHtml(ctx.activeMapName)}</strong></p>
          </div>
        </div>

        <div class="gmenu-setting-group">
          <label class="gmenu-field-label" for="gmenu-map-select">Escenario activo</label>
          <select id="gmenu-map-select" class="gmenu-select" data-gmenu-map-select>
            ${mapOptionsHtml}
          </select>
        </div>

        <label class="gmenu-check-row">
          <input type="checkbox" data-gmenu-toggle-nameplate ${ctx.showNameplate ? 'checked' : ''} />
          <span>Mostrar etiqueta de nombre sobre el personaje</span>
        </label>

        <div class="gmenu-setting-group">
          <div class="gmenu-setting-head">
            <strong>🔊 Audio</strong>
            <button type="button" class="gmenu-mini-parchment-btn" data-gmenu-action="reset-audio">Restaurar</button>
          </div>
          <label class="gmenu-slider-row">
            <div><span>Música</span><strong data-gmenu-audio-val="music">${Math.round(ctx.audioSettings.musicVolume * 100)}%</strong></div>
            <input type="range" min="0" max="100" step="5" value="${Math.round(ctx.audioSettings.musicVolume * 100)}" data-gmenu-audio="music" />
          </label>
          <label class="gmenu-slider-row">
            <div><span>Efectos (SFX)</span><strong data-gmenu-audio-val="sfx">${Math.round(ctx.audioSettings.sfxVolume * 100)}%</strong></div>
            <input type="range" min="0" max="100" step="5" value="${Math.round(ctx.audioSettings.sfxVolume * 100)}" data-gmenu-audio="sfx" />
          </label>
        </div>

        <div class="gmenu-settings-footer-actions">
          <button type="button" class="gmenu-parchment-btn is-primary" data-gmenu-action="close">
            ✦ Continuar aventura
          </button>
          <button type="button" class="gmenu-parchment-btn is-danger" data-gmenu-action="exit-title">
            🚪 ${escapeMenuHtml(ctx.exitLabel)}
          </button>
        </div>
      </section>

      <section class="gmenu-page">
        <div class="gmenu-page-head">
          <div>
            <span class="gmenu-page-kicker">CONTROL DE CÁMARA HD-2D</span>
            <h2>🎥 Cámara y Zoom</h2>
            <p class="gmenu-page-sub">Gira con <kbd>Q</kbd>/<kbd>E</kbd> o rueda · Paneo con clic derecho</p>
          </div>
        </div>

        <div class="gmenu-cam-steppers">
          <div class="gmenu-cam-box">
            <span>Ángulo actual</span>
            <div class="gmenu-stepper">
              <button type="button" class="gmenu-mini-parchment-btn" data-gmenu-action="rot-left">↺</button>
              <strong data-gmenu-cam-angle>${ctx.cameraAngleDeg}°</strong>
              <button type="button" class="gmenu-mini-parchment-btn" data-gmenu-action="rot-right">↻</button>
            </div>
          </div>
          <div class="gmenu-cam-box">
            <span>Zoom (125%–250%)</span>
            <div class="gmenu-stepper">
              <button type="button" class="gmenu-mini-parchment-btn" data-gmenu-action="zoom-out">−</button>
              <strong data-gmenu-cam-zoom>${ctx.cameraZoomPercent}%</strong>
              <button type="button" class="gmenu-mini-parchment-btn" data-gmenu-action="zoom-in">+</button>
            </div>
          </div>
        </div>

        <div class="gmenu-setting-group">
          <label class="gmenu-slider-row">
            <div><span>Velocidad de rotación</span><strong data-gmenu-cam-val="rotation">${ctx.cameraSettings.rotationSpeed.toFixed(1)}×</strong></div>
            <input type="range" min="${MIN_CAMERA_SPEED}" max="${MAX_CAMERA_SPEED}" step="0.1" value="${ctx.cameraSettings.rotationSpeed.toFixed(1)}" data-gmenu-cam="rotation" />
          </label>
          <label class="gmenu-slider-row">
            <div><span>Movimiento de cámara</span><strong data-gmenu-cam-val="pan">${ctx.cameraSettings.panSpeed.toFixed(1)}×</strong></div>
            <input type="range" min="${MIN_CAMERA_SPEED}" max="${MAX_CAMERA_SPEED}" step="0.1" value="${ctx.cameraSettings.panSpeed.toFixed(1)}" data-gmenu-cam="pan" />
          </label>
          <label class="gmenu-slider-row">
            <div><span>Velocidad de zoom</span><strong data-gmenu-cam-val="zoom">${ctx.cameraSettings.zoomSpeed.toFixed(1)}×</strong></div>
            <input type="range" min="${MIN_CAMERA_SPEED}" max="${MAX_CAMERA_SPEED}" step="0.1" value="${ctx.cameraSettings.zoomSpeed.toFixed(1)}" data-gmenu-cam="zoom" />
          </label>
        </div>

        <div class="gmenu-cam-footer-btns">
          <button type="button" class="gmenu-parchment-btn" data-gmenu-action="reset-camera">🎯 Centrar cámara (R)</button>
          <button type="button" class="gmenu-parchment-btn" data-gmenu-action="reset-camera-speeds">↺ Restaurar velocidades</button>
        </div>
      </section>
    </div>
  `;
}
