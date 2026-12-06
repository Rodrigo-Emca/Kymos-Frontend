import type {
  BaseSpeciesInfo,
  BaseSpeciesLatin,
  CharacterGender,
  CharacterGenderOption,
  CharacterSpeciesDefinition,
  CharacterStatKey,
  CharacterStatMetadata,
  CharacterStats,
  PlayerCharacterProfile,
} from './types';
import { normalizeCharacterName, sanitizeCharacterName } from './name-registry';

/** Presupuesto fijo e inmutable de puntos base repartidos entre los 8 atributos. */
export const CHARACTER_STAT_BUDGET = 25;

/** Rango permitido por atributo individual al crear un personaje base. */
export const MIN_BASE_STAT_VALUE = 1;
export const MAX_BASE_STAT_VALUE = 6;

export const CHARACTER_STAT_LIST: readonly CharacterStatMetadata[] = [
  {
    key: 'fuerza',
    label: 'Fuerza',
    shortLabel: 'FUE',
    description: 'Combate cuerpo a cuerpo, carga y eficacia al talar o minar.',
  },
  {
    key: 'agilidad',
    label: 'Agilidad',
    shortLabel: 'AGI',
    description: 'Velocidad de desplazamiento, esquive y eficiencia al explorar.',
  },
  {
    key: 'inteligencia',
    label: 'Inteligencia',
    shortLabel: 'INT',
    description: 'Potencia mágica, reserva de maná y recetas o hechizos complejos.',
  },
  {
    key: 'resistencia',
    label: 'Resistencia',
    shortLabel: 'RES',
    description: 'Salud, defensa física y aguante en jornadas largas.',
  },
  {
    key: 'destreza',
    label: 'Destreza',
    shortLabel: 'DES',
    description: 'Rapidez agrícola, precisión en pesca y calidad en artesanía fina.',
  },
  {
    key: 'carisma',
    label: 'Carisma',
    shortLabel: 'CAR',
    description: 'Mejores precios de comercio, reputación y afinidad con NPCs.',
  },
  {
    key: 'suerte',
    label: 'Suerte',
    shortLabel: 'SUE',
    description: 'Probabilidad de hallazgos raros y eventos críticos favorables.',
  },
  {
    key: 'energia',
    label: 'Energía',
    shortLabel: 'ENE',
    description: 'Reserva diaria de acciones antes de necesitar descanso o comida.',
  },
] as const;

export const CHARACTER_GENDERS: readonly CharacterGenderOption[] = [
  { id: 'femenino', label: 'Femenino', shortLabel: 'Fem.' },
  { id: 'masculino', label: 'Masculino', shortLabel: 'Masc.' },
  { id: 'no-binario', label: 'No binario', shortLabel: 'Neutro' },
] as const;

/** Las 9 especies base de la matriz 9×9 de Kymos (nomenclatura latina oficial). */
export const BASE_SPECIES_LATIN_INFO: Readonly<Record<BaseSpeciesLatin, BaseSpeciesInfo>> = {
  Vulpes: { latinName: 'Vulpes', commonName: 'Zorro', archetype: 'Explorador astuto' },
  Felis: { latinName: 'Felis', commonName: 'Gato', archetype: 'Combatiente ágil' },
  Procyon: { latinName: 'Procyon', commonName: 'Mapache', archetype: 'Comerciante y artesano' },
  Bubo: { latinName: 'Bubo', commonName: 'Búho', archetype: 'Mago y vigía aéreo' },
  Hydrochoerus: {
    latinName: 'Hydrochoerus',
    commonName: 'Carpincho',
    archetype: 'Agricultor y diplomático',
  },
  Ursus: { latinName: 'Ursus', commonName: 'Oso', archetype: 'Guardián robusto' },
  Meles: { latinName: 'Meles', commonName: 'Tejón', archetype: 'Excavador resistente' },
  Castor: { latinName: 'Castor', commonName: 'Castor', archetype: 'Constructor fluvial' },
  Cervus: { latinName: 'Cervus', commonName: 'Ciervo', archetype: 'Mago natural veloz' },
};

/**
 * Catálogo cerrado y pre-diseñado de personajes jugables de Kymos.
 * Todos comienzan con la misma túnica inicial básica de lino y cinturón de cuerda;
 * los 8 atributos base son inmutables y suman exactamente `CHARACTER_STAT_BUDGET` (25).
 */
export const CHARACTER_CATALOG: readonly CharacterSpeciesDefinition[] = [
  {
    id: 'vulpes-cervus',
    latinName: 'Vulpes-Cervus',
    commonName: 'Zorro-Ciervo',
    parentSpecies: ['Vulpes', 'Cervus'],
    archetype: 'Mago Silvestre · Mensajero Veloz',
    description:
      'Ágil, intuitivo y de paso ligero. Sus astas rúnicas canalizan con naturalidad la magia del bosque mientras recorre el valle sin esfuerzo.',
    playable: true,
    spriteSheetUrl: './assets/characters/vulpes-cervus/spritesheet.png',
    portraitUrl: './assets/characters/vulpes-cervus/portrait.png',
    accentColor: '#d97b3e',
    baseStats: {
      fuerza: 2,
      agilidad: 5,
      inteligencia: 5,
      resistencia: 2,
      destreza: 3,
      carisma: 2,
      suerte: 3,
      energia: 3,
    },
  },
  {
    id: 'procyon-bubo',
    latinName: 'Procyon-Bubo',
    commonName: 'Mapache-Búho',
    parentSpecies: ['Procyon', 'Bubo'],
    archetype: 'Cartógrafo Nocturno · Erudito Viajero',
    description:
      'Observador incansable de mirada dorada y manos minuciosas. Combina sabiduría arcana con instinto artesanal para descubrir secretos y tesoros.',
    playable: true,
    spriteSheetUrl: './assets/characters/procyon-bubo/spritesheet.png',
    portraitUrl: './assets/characters/procyon-bubo/portrait.png',
    accentColor: '#c98e42',
    baseStats: {
      fuerza: 1,
      agilidad: 3,
      inteligencia: 5,
      resistencia: 2,
      destreza: 4,
      carisma: 3,
      suerte: 4,
      energia: 3,
    },
  },
  {
    id: 'procyon-hydrochoerus',
    latinName: 'Procyon-Hydrochoerus',
    commonName: 'Mapache-Carpincho',
    parentSpecies: ['Procyon', 'Hydrochoerus'],
    archetype: 'Horticultor Amigable · Granja y Comercio',
    description:
      'De trato sereno y temple resistente. Sobresale cultivando la tierra, negociando con los aldeanos y sosteniendo jornadas largas con una sonrisa.',
    playable: true,
    spriteSheetUrl: './assets/characters/procyon-hydrochoerus/spritesheet.png',
    portraitUrl: './assets/characters/procyon-hydrochoerus/portrait.png',
    accentColor: '#9c6644',
    baseStats: {
      fuerza: 3,
      agilidad: 2,
      inteligencia: 2,
      resistencia: 4,
      destreza: 4,
      carisma: 5,
      suerte: 2,
      energia: 3,
    },
  },
] as const;

export function sumCharacterStats(stats: CharacterStats): number {
  let total = 0;
  for (const meta of CHARACTER_STAT_LIST) {
    total += stats[meta.key];
  }
  return total;
}

export function getStatValue(stats: CharacterStats, key: CharacterStatKey): number {
  return stats[key];
}

export function getPlayableCharacters(): readonly CharacterSpeciesDefinition[] {
  return CHARACTER_CATALOG.filter((entry) => entry.playable && entry.spriteSheetUrl !== null);
}

export function getCharacterSpeciesById(id: string): CharacterSpeciesDefinition | undefined {
  return CHARACTER_CATALOG.find((entry) => entry.id === id);
}

export function getDefaultPlayableCharacter(): CharacterSpeciesDefinition {
  const playable = getPlayableCharacters();
  if (playable.length === 0) {
    throw new Error('No hay especies jugables registradas en CHARACTER_CATALOG.');
  }
  return playable[0];
}

export function getGenderLabel(gender: CharacterGender): string {
  return CHARACTER_GENDERS.find((option) => option.id === gender)?.label ?? 'No binario';
}

export function createPlayerCharacterProfile(input: {
  name: string;
  gender: CharacterGender;
  speciesId: string;
  createdAt?: string;
}): PlayerCharacterProfile {
  const species = getCharacterSpeciesById(input.speciesId);
  if (!species || !species.playable || !species.spriteSheetUrl || !species.portraitUrl) {
    throw new Error(`La especie "${input.speciesId}" no está disponible como personaje jugable.`);
  }

  const sanitizedName = sanitizeCharacterName(input.name);
  const normalizedName = normalizeCharacterName(sanitizedName);
  const createdAt = input.createdAt ?? new Date().toISOString();

  return {
    id: `char_${species.id}_${normalizedName.replace(/[^a-z0-9]+/g, '-')}`,
    name: sanitizedName,
    normalizedName,
    gender: input.gender,
    speciesId: species.id,
    latinSpeciesName: species.latinName,
    commonSpeciesName: species.commonName,
    spriteSheetUrl: species.spriteSheetUrl,
    portraitUrl: species.portraitUrl,
    baseStats: { ...species.baseStats },
    createdAt,
  };
}
