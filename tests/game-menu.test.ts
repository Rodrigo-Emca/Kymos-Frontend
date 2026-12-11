import { describe, expect, it } from 'vitest';
import {
  createPlayerCharacterProfile,
  createStarterEquipmentState,
  equipItemFromBag,
  getDefaultPlayableCharacter,
} from '../src/core/characters';
import {
  GAME_MENU_SECTIONS,
  computeGuideProgress,
  cycleGameMenuSection,
  getGameMenuSectionMeta,
} from '../src/core/world';

describe('Menú General In-Game («Guía del Viajero», T-037)', () => {
  it('define las 9 secciones del libro con ranuras radiales únicas incluyendo Mapa y Ajustes', () => {
    expect(GAME_MENU_SECTIONS).toHaveLength(9);
    const ids = new Set(GAME_MENU_SECTIONS.map((s) => s.id));
    const slots = new Set(GAME_MENU_SECTIONS.map((s) => s.hubSlot));
    expect(ids.size).toBe(9);
    expect(slots.size).toBe(9);
    expect(ids.has('mapa')).toBe(true);
    expect(ids.has('equipo')).toBe(true);
    expect(ids.has('ajustes')).toBe(true);
    expect(getGameMenuSectionMeta('mapa').shortcutHint).toBe('M');
  });

  it('cicla secciones en ambas direcciones con envolvimiento circular (Q/E)', () => {
    expect(cycleGameMenuSection('equipo', 1)).toBe('inventario');
    expect(cycleGameMenuSection('equipo', -1)).toBe('ajustes');
    expect(cycleGameMenuSection('ajustes', 1)).toBe('equipo');
    expect(cycleGameMenuSection('mapa', -1)).toBe('desafios');
    expect(cycleGameMenuSection('mapa', 1)).toBe('misiones');
  });

  it('calcula el progreso de Desafíos, Colecciones, Misiones y Correo desde el estado real', () => {
    const profile = createPlayerCharacterProfile({
      name: 'Lyra',
      gender: 'femenino',
      speciesId: getDefaultPlayableCharacter().id,
    });
    const baseEquipment = createStarterEquipmentState();

    const initial = computeGuideProgress({
      profile,
      equipment: baseEquipment,
      activeMapName: 'Parcela Inicial del Valle',
      discoveredSettlements: 1,
      customMarkersCount: 0,
      visitedMapOnce: false,
    });

    expect(initial.letters[0].subject).toContain('Lyra');
    expect(initial.challengesPercent).toBeGreaterThan(0);
    expect(initial.challengesPercent).toBeLessThan(100);
    expect(initial.quests.find((q) => q.id === 'quest-map')?.completed).toBe(false);

    // Simular progreso: equipar objeto, descubrir aldeas y colocar marcadores
    const eqIndex = baseEquipment.bagItems.findIndex((i) => i.category === 'equipment' && i.slot);
    const equipped = eqIndex >= 0 ? equipItemFromBag(baseEquipment, eqIndex).state : baseEquipment;

    const progressed = computeGuideProgress({
      profile,
      equipment: equipped,
      activeMapName: 'Parcela Inicial del Valle',
      discoveredSettlements: 5,
      customMarkersCount: 3,
      visitedMapOnce: true,
    });

    expect(progressed.challengesPercent).toBeGreaterThan(initial.challengesPercent);
    expect(progressed.quests.find((q) => q.id === 'quest-map')?.completed).toBe(true);
    expect(progressed.collections.find((c) => c.id === 'col-notes')?.discovered).toBe(3);
  });
});
