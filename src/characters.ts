import type { CharacterId } from './types';

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  species: string;
  tagline: string;
  accentColor: string;
}

export const DEFAULT_CHARACTER_ID: CharacterId = 'penguin';

export const CHARACTERS: readonly CharacterDefinition[] = [
  {
    id: 'penguin',
    name: 'Pipo',
    species: 'Pingüino',
    tagline: 'Ágil sobre el hielo',
    accentColor: '#38bdf8',
  },
  {
    id: 'fox',
    name: 'Zuri',
    species: 'Zorro',
    tagline: 'Astuto del bosque',
    accentColor: '#fb923c',
  },
  {
    id: 'frog',
    name: 'Croac',
    species: 'Rana',
    tagline: 'Veloz de la charca',
    accentColor: '#4ade80',
  },
  {
    id: 'panda',
    name: 'Bambú',
    species: 'Panda',
    tagline: 'Sereno y decidido',
    accentColor: '#c084fc',
  },
];

export function getCharacterById(id: CharacterId): CharacterDefinition {
  return CHARACTERS.find((character) => character.id === id) ?? CHARACTERS[0];
}
