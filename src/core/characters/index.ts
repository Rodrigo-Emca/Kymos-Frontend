export type {
  BaseSpeciesInfo,
  BaseSpeciesLatin,
  CharacterFaceRig,
  CharacterGender,
  CharacterGenderOption,
  CharacterNameCheckResult,
  CharacterNameValidationCode,
  CharacterSpeciesDefinition,
  CharacterStatKey,
  CharacterStatMetadata,
  CharacterStats,
  PlayerCharacterProfile,
  RemoteNameAvailabilityChecker,
} from './types';

export {
  BASE_SPECIES_LATIN_INFO,
  CHARACTER_CATALOG,
  CHARACTER_GENDERS,
  CHARACTER_STAT_BUDGET,
  CHARACTER_STAT_LIST,
  MAX_BASE_STAT_VALUE,
  MIN_BASE_STAT_VALUE,
  applyCharacterCatalogUpdates,
  cloneCharacterSpecies,
  createPlayerCharacterProfile,
  getCharacterCatalog,
  getCharacterSpeciesById,
  getDefaultPlayableCharacter,
  getGenderLabel,
  getPlayableCharacters,
  getStatValue,
  sumCharacterStats,
  validateCharacterSpeciesEntry,
  type CharacterValidationResult,
} from './catalog';

export {
  generateRandomCharacterName,
  type RandomNameGeneratorOptions,
} from './name-generator';

export {
  CHARACTER_NAME_MAX_LENGTH,
  CHARACTER_NAME_MIN_LENGTH,
  CharacterNameRegistry,
  normalizeCharacterName,
  sanitizeCharacterName,
  validateCharacterNameFormat,
  type CharacterNameRegistryOptions,
} from './name-registry';

export { CharacterProfileStore } from './profile-storage';
