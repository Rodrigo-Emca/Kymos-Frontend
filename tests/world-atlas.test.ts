import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  clampCoord01,
  cloneWorldAtlas,
  computeWorldProgressStats,
  createCustomContinent,
  createCustomSettlement,
  createPlanZone,
  filterSettlements,
  findNearestRegionId,
  findSettlementPlan,
  validateWorldAtlas,
  type WorldAtlasDocument,
} from '../src/core/world-atlas';

const atlasFilePath = resolve(process.cwd(), 'public', 'world', 'world-atlas.json');

function loadRealAtlas(): WorldAtlasDocument {
  const raw = readFileSync(atlasFilePath, 'utf8');
  return JSON.parse(raw) as WorldAtlasDocument;
}

describe('world-atlas core', () => {
  it('valida correctamente el archivo real public/world/world-atlas.json', () => {
    const atlas = loadRealAtlas();
    const check = validateWorldAtlas(atlas);
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(atlas.layers.length).toBe(13);
    expect(atlas.continents.length).toBe(6);
    expect(atlas.regions.length).toBe(35);
    expect(atlas.settlements.length).toBe(615);
    expect(atlas.settlementPlans.length).toBeGreaterThanOrEqual(1);
  });

  it('rechaza documentos con schemaVersion o campos obligatorios inválidos', () => {
    expect(validateWorldAtlas(null).valid).toBe(false);
    const bad = cloneWorldAtlas(loadRealAtlas());
    bad.world.name = '   ';
    expect(validateWorldAtlas(bad).valid).toBe(false);
  });

  it('calcula métricas de progreso de liberación región por región', () => {
    const atlas = loadRealAtlas();
    const stats = computeWorldProgressStats(atlas);
    expect(stats.totalRegions).toBe(35);
    expect(stats.regionsByStatus.en_desarrollo).toBeGreaterThanOrEqual(1);
    expect(stats.settlementsWithPlan).toBeGreaterThanOrEqual(1);
    expect(stats.settlementsWithPlayableMap).toBeGreaterThanOrEqual(1);
  });

  it('filtra asentamientos por búsqueda, región, tipo y plano Watabou', () => {
    const atlas = loadRealAtlas();
    const withPlan = filterSettlements(atlas, { onlyWithPlan: true });
    expect(withPlan.length).toBe(1);
    expect(withPlan[0].planId).toBe('pueblo-inicial');

    const plan = findSettlementPlan(atlas, withPlan[0].planId);
    expect(plan).not.toBeNull();
    expect(plan?.zones.some((z) => z.category === 'granja')).toBe(true);

    const capitals = filterSettlements(atlas, { kinds: ['capital'] });
    expect(capitals.length).toBe(35);
  });

  it('crea continentes, pueblos y zonas de plano con coordenadas acotadas 0..1', () => {
    const atlas = loadRealAtlas();
    const nearest = findNearestRegionId(atlas, 0.2, 0.3);
    const customSettlement = createCustomSettlement(atlas, {
      name: 'Aldea del Arroyo',
      regionId: nearest,
      x: 1.4,
      y: -0.2,
      kind: 'aldea',
    });
    expect(customSettlement.x).toBe(1);
    expect(customSettlement.y).toBe(0);
    expect(customSettlement.regionId).toBe(nearest);

    const cont = createCustomContinent({ name: 'Archipiélago Nuevo', x: 0.5, y: 0.5 });
    expect(cont.name).toBe('Archipiélago Nuevo');

    const zone = createPlanZone({ name: 'Herrería', category: 'comercio', x: 0.55, y: 0.48 });
    expect(zone.category).toBe('comercio');
    expect(clampCoord01(Number.NaN)).toBe(0.5);
  });
});
