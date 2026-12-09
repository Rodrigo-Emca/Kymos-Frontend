import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const frontendRoot = resolve(__dirname, '..');
const workspaceRoot = resolve(frontendRoot, '..');

const sourceMapPath = resolve(workspaceRoot, 'referencias', 'mundo', 'mundo-maestro-azgaar.map');
const outputAtlasPath = resolve(frontendRoot, 'public', 'world', 'world-atlas.json');

// Escala 6 exacta 1:1 respecto al lienzo lógico de Azgaar (1278×910 × 6 = 7668×5460).
const IMAGE_WIDTH = 7668;
const IMAGE_HEIGHT = 5460;

function round4(n) {
  return Math.round(n * 10000) / 10000;
}

function clamp01(n) {
  return Math.max(0, Math.min(1, n));
}

function calibratePoint(x, y, graphWidth, graphHeight) {
  return {
    x: round4(clamp01(x / graphWidth)),
    y: round4(clamp01(y / graphHeight)),
  };
}

function classifySettlementKind(burg) {
  if (burg.capital) return 'capital';
  const pop = Number(burg.population ?? 0);
  if (pop >= 12) return 'ciudad';
  if (pop >= 3) return 'pueblo';
  return 'aldea';
}

function buildAtlasFromAzgaarMap(rawText) {
  const lines = rawText.split(/\r?\n/);
  if (lines.length < 155) {
    throw new Error(`El archivo .map parece incompleto (${lines.length} líneas).`);
  }

  const metaParts = lines[0].split('|');
  const azgaarVersion = metaParts[0] || 'unknown';
  const seed = metaParts[3] || '';
  const settings = JSON.parse(lines[1]);
  const graphWidth = Number(settings?.graph?.width) || 1278;
  const graphHeight = Number(settings?.graph?.height) || 910;

  const features = JSON.parse(lines[134]).filter((f) => f && f.land);
  const rawStates = JSON.parse(lines[136]).filter((s) => s && s.i > 0 && !s.removed);
  const rawBurgs = JSON.parse(lines[137]).filter((b) => b && b.i > 0 && !b.removed);

  const burgsByFeature = new Map();
  for (const b of rawBurgs) {
    if (!burgsByFeature.has(b.feature)) burgsByFeature.set(b.feature, []);
    burgsByFeature.get(b.feature).push(b);
  }

  const continentPresets = [
    { featureId: 4, id: 'cont-noroeste', name: 'Continente Noroeste', notes: 'Continente occidental templado con gran bahía interior y puente natural.' },
    { featureId: 2, id: 'cont-norte', name: 'Continente Norte', notes: 'Tierras septentrionales con fiordos y costas recortadas.' },
    { featureId: 9, id: 'cont-lago-este', name: 'Isla del Lago Oriental', notes: 'Isla mayor al noreste con un gran lago interior.' },
    { featureId: 13, id: 'cont-islas-centrales', name: 'Archipiélago Central', notes: 'Islas estratégicas en el mar interior entre continentes.' },
    { featureId: 19, id: 'cont-sureste', name: 'Continente Sureste', notes: 'Mayor masa continental, atravesada por la gran cordillera nevada.' },
    { featureId: 34, id: 'cont-austral', name: 'Isla Austral', notes: 'Isla fría del sur con cordillera longitudinal y bosques espesos.' },
  ];

  const featureById = new Map(features.map((f) => [f.i, f]));
  const continents = continentPresets.map((preset) => {
    const feat = featureById.get(preset.featureId);
    const list = burgsByFeature.get(preset.featureId) ?? [];
    const avgX = list.length ? list.reduce((acc, b) => acc + b.x, 0) / list.length : graphWidth / 2;
    const avgY = list.length ? list.reduce((acc, b) => acc + b.y, 0) / list.length : graphHeight / 2;
    const pos = calibratePoint(avgX, avgY, graphWidth, graphHeight);
    return {
      id: preset.id,
      name: preset.name,
      x: pos.x,
      y: pos.y,
      area: feat ? Math.round(feat.area) : 0,
      notes: preset.notes,
    };
  });

  const starterBurgCandidate =
    rawBurgs.find((b) => b.i === 42) ?? rawBurgs.find((b) => !b.capital) ?? rawBurgs[0];
  const starterStateId = starterBurgCandidate?.state ?? rawStates[0]?.i ?? 1;

  const regions = rawStates.map((state) => {
    const poleX = Array.isArray(state.pole) ? state.pole[0] : graphWidth / 2;
    const poleY = Array.isArray(state.pole) ? state.pole[1] : graphHeight / 2;
    const pos = calibratePoint(poleX, poleY, graphWidth, graphHeight);
    const isStarter = state.i === starterStateId;

    return {
      id: `region-${state.i}`,
      azgaarStateId: state.i,
      name: isStarter ? 'Valle Inicial (Renombrar)' : state.name,
      originalName: state.name,
      title: state.fullName || state.name,
      color: state.color || '#7ca37a',
      x: pos.x,
      y: pos.y,
      area: Math.round(Number(state.area ?? 0)),
      capitalSettlementId: state.capital ? `settlement-${state.capital}` : null,
      status: isStarter ? 'en_desarrollo' : 'planificada',
      releaseOrder: isStarter ? 1 : null,
      notes: isStarter
        ? 'Región propuesta para la primera fase de lanzamiento (puedes moverla o renombrarla libremente).'
        : '',
    };
  });

  const settlements = rawBurgs.map((burg) => {
    const pos = calibratePoint(burg.x, burg.y, graphWidth, graphHeight);
    const isStarterVillage = starterBurgCandidate && burg.i === starterBurgCandidate.i;
    const rawPop = Number(burg.population ?? 0);
    const approxInhabitants = Math.max(40, Math.round(rawPop * 1000));

    return {
      id: `settlement-${burg.i}`,
      regionId: `region-${burg.state}`,
      name: isStarterVillage ? 'Pueblo Inicial (Ejemplo)' : burg.name,
      originalName: burg.name,
      kind: isStarterVillage ? 'aldea' : classifySettlementKind(burg),
      x: pos.x,
      y: pos.y,
      population: isStarterVillage ? 95 : approxInhabitants,
      hasPort: Boolean(burg.port),
      hasWalls: Boolean(burg.walls),
      hasCitadel: Boolean(burg.citadel),
      status: isStarterVillage ? 'en_desarrollo' : 'planificada',
      notes: isStarterVillage
        ? 'Aldea rural inicial con río, puente y 8 parcelas agrícolas (plano Watabou de referencia). Aquí se ubicará la granja del jugador.'
        : '',
      planId: isStarterVillage ? 'pueblo-inicial' : null,
      linkedMapIds: isStarterVillage ? ['parcela-inicial-del-valle-copia'] : [],
    };
  });

  const settlementPlans = [
    {
      id: 'pueblo-inicial',
      name: 'Pueblo Inicial (Plano Watabou)',
      sourceName: 'Cowgarden (Watabou Village Generator v1.6.9)',
      imageUrl: './world/settlements/pueblo-inicial/pueblo-inicial.webp',
      geoJsonUrl: './world/settlements/pueblo-inicial/pueblo-inicial.json',
      notes:
        'Referencia estructural de aldea rural (~95 hab.). Más adelante podremos reemplazarlo por una versión más detallada o generada con herramienta propia.',
      zones: [
        {
          id: 'zone-granja-jugador',
          name: 'Granja del Jugador (propuesta)',
          category: 'granja',
          x: 0.34,
          y: 0.72,
          linkedMapId: 'parcela-inicial-del-valle-copia',
          notes: 'Parcela agrícola junto al río y el bosque sur, ideal para el inicio del personaje.',
        },
        {
          id: 'zone-puente-central',
          name: 'Puente del Arroyo',
          category: 'referencia',
          x: 0.48,
          y: 0.5,
          linkedMapId: null,
          notes: 'Cruce principal de madera que une la ribera oeste con el núcleo del pueblo.',
        },
        {
          id: 'zone-plaza-aldea',
          name: 'Núcleo de la Aldea',
          category: 'comercio',
          x: 0.54,
          y: 0.41,
          linkedMapId: null,
          notes: 'Edificio más grande junto al cruce de caminos (posible taberna / mercado local).',
        },
      ],
    },
  ];

  return {
    schemaVersion: 'kymos-world-atlas-v1',
    updatedAt: new Date().toISOString(),
    world: {
      name: 'Mundo de Kymos (Pendiente de nombre)',
      subtitle: 'Mapa mundi maestro (Escala 6) · Liberación progresiva región por región',
      notes:
        'Terreno generado en Azgaar (seed 889299812, 7668×5460 WebP). Los nombres, regiones, pueblos y estados de lanzamiento se editan desde esta vista sin tocar la geografía base.',
      azgaarVersion,
      seed,
      imageWidth: IMAGE_WIDTH,
      imageHeight: IMAGE_HEIGHT,
      graphWidth,
      graphHeight,
    },
    layers: [
      { id: 'biomas', label: 'Biomas y Relieve', url: './world/layers/mundo-biomas.webp', description: 'Vegetación, bosques, cordilleras y biomas en Escala 6.' },
      { id: 'relieve', label: 'Relieve (Montañas y Bosques)', url: './world/layers/mundo-relieve.webp', description: 'Iconografía limpia de montañas, colinas, bosques y pantanos.' },
      { id: 'estados-fronteras', label: 'Regiones y Fronteras', url: './world/layers/mundo-estados-fronteras.webp', description: 'División territorial completa de los 35 estados/regiones.' },
      { id: 'fronteras', label: 'Solo Fronteras', url: './world/layers/mundo-fronteras.webp', description: 'Líneas de frontera sobre silueta limpia.' },
      { id: 'estados', label: 'Solo Regiones', url: './world/layers/mundo-estados.webp', description: 'Relleno de estados/reinos sin líneas de frontera.' },
      { id: 'base', label: 'Base Limpia', url: './world/layers/mundo-base.webp', description: 'Silueta limpia de continentes, islas, lagos y ríos.' },
      { id: 'rutas', label: 'Rutas y Caminos', url: './world/layers/mundo-rutas.webp', description: 'Caminos terrestres principales y rutas marítimas.' },
      { id: 'altura', label: 'Altura / Altimetría', url: './world/layers/mundo-altura.webp', description: 'Mapa altimétrico de llanuras, mesetas y cordilleras.' },
      { id: 'culturas', label: 'Culturas', url: './world/layers/mundo-culturas.webp', description: 'Distribución de las áreas culturales base.' },
      { id: 'religiones', label: 'Religiones', url: './world/layers/mundo-religiones.webp', description: 'Distribución de religiones base.' },
      { id: 'temperatura', label: 'Temperaturas', url: './world/layers/mundo-temperatura.webp', description: 'Zonas climáticas e isotermas anuales.' },
      { id: 'precipitacion', label: 'Precipitaciones', url: './world/layers/mundo-precipitacion.webp', description: 'Intensidad de lluvias y zonas húmedas/áridas.' },
      { id: 'mercados', label: 'Mercados Principales', url: './world/layers/mundo-mercados.webp', description: 'Áreas de influencia de mercados y nodos comerciales.' },
    ],
    continents,
    regions,
    settlements,
    settlementPlans,
  };
}

if (!existsSync(sourceMapPath)) {
  console.error(`No se encontró el archivo maestro: ${sourceMapPath}`);
  process.exit(1);
}

const rawMap = readFileSync(sourceMapPath, 'utf8');
const atlas = buildAtlasFromAzgaarMap(rawMap);

mkdirSync(dirname(outputAtlasPath), { recursive: true });
writeFileSync(outputAtlasPath, JSON.stringify(atlas, null, 2) + '\n', 'utf8');

console.log(
  `world-atlas.json (Escala 6: ${IMAGE_WIDTH}x${IMAGE_HEIGHT}) generado OK: ${atlas.layers.length} capas, ${atlas.continents.length} continentes, ${atlas.regions.length} regiones, ${atlas.settlements.length} asentamientos.`
);
