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

export {
  EQUIPMENT_EXTRA_STAT_MAX,
  EQUIPMENT_SLOTS,
  NATURAL_STAT_MAX,
  PILOT_SAMPLE_BAG_ITEMS,
  STARTER_LINEN_TUNIC,
  STARTER_TRAVEL_BAG,
  TOTAL_STAT_DISPLAY_MAX,
  computeActivityBonuses,
  computeEffectiveStats,
  createStarterEquipmentState,
  equipItemFromBag,
  formatItemModifiersSummary,
  getBagCapacity,
  unequipSlotToBag,
  type ActivityBonusGroup,
  type ActivityBonusItem,
  type EffectiveStatBreakdown,
  type EquipmentSlotId,
  type EquipmentSlotMeta,
  type InventoryItemDefinition,
  type PlayerEquipmentState,
} from './equipment';
