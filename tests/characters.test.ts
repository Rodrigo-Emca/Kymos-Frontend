import { describe, expect, it } from 'vitest';
import { CHARACTERS, DEFAULT_CHARACTER_ID, getCharacterById } from '../src/characters';

describe('CHARACTERS', () => {
  it('define 4 personajes únicos incluyendo al pingüino como predeterminado', () => {
    expect(CHARACTERS).toHaveLength(4);
    expect(DEFAULT_CHARACTER_ID).toBe('penguin');

    const ids = CHARACTERS.map((character) => character.id);
    expect(new Set(ids).size).toBe(4);
    expect(ids).toContain('penguin');
  });

  it('devuelve el personaje correcto mediante getCharacterById', () => {
    expect(getCharacterById('penguin').species).toBe('Pingüino');
    expect(getCharacterById('fox').species).toBe('Zorro');
    expect(getCharacterById('frog').species).toBe('Rana');
    expect(getCharacterById('panda').species).toBe('Panda');
  });
});
