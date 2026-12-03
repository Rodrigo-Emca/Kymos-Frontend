import { describe, expect, it } from 'vitest';
import { ScreenState } from '../src/screen-state';

describe('ScreenState', () => {
  it('inicia en el menú principal sin partida activa (Continuar deshabilitado)', () => {
    const state = new ScreenState();
    const snapshot = state.getSnapshot();

    expect(snapshot.screen).toBe('menu');
    expect(snapshot.menuView).toBe('main');
    expect(snapshot.canContinue).toBe(false);
    expect(snapshot.paused).toBe(false);
    expect(state.continueGame()).toBe(false);
    expect(state.isMenu).toBe(true);
  });

  it('permite abrir y cerrar la vista "Cómo jugar" solo desde el menú', () => {
    const state = new ScreenState();

    expect(state.openHowToPlay()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('how-to-play');

    expect(state.closeHowToPlay()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('main');

    // No debe abrir subvistas del menú durante una partida activa
    state.startNewGame();
    expect(state.openCharacterSelect()).toBe(false);
    expect(state.openHowToPlay()).toBe(false);
    expect(state.openRecords()).toBe(false);
    expect(state.openSettings()).toBe(false);
    expect(state.getSnapshot().menuView).toBe('main');
  });

  it('permite abrir y cerrar las vistas "Selección de personaje", "Récords" y "Ajustes" desde el menú', () => {
    const state = new ScreenState();

    expect(state.openCharacterSelect()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('character-select');
    expect(state.closeMenuSubView()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('main');

    expect(state.openRecords()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('records');

    expect(state.closeMenuSubView()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('main');

    expect(state.openSettings()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('settings');

    expect(state.closeMenuSubView()).toBe(true);
    expect(state.getSnapshot().menuView).toBe('main');
    expect(state.closeMenuSubView()).toBe(false);
  });

  it('pasa a partida activa al iniciar juego y habilita la pausa únicamente fuera del menú', () => {
    const state = new ScreenState();

    // En el menú no se puede pausar
    expect(state.togglePause()).toBe(false);
    expect(state.isMenu).toBe(true);

    state.startNewGame();
    expect(state.isPlaying).toBe(true);
    expect(state.canContinue).toBe(true);

    expect(state.togglePause()).toBe(true);
    expect(state.isPaused).toBe(true);

    expect(state.togglePause()).toBe(true);
    expect(state.isPlaying).toBe(true);
  });

  it('mantiene habilitado "Continuar Juego" si se vuelve al menú desde una partida activa', () => {
    const state = new ScreenState();
    state.startNewGame();

    expect(state.returnToMenu()).toBe(true);
    expect(state.isMenu).toBe(true);
    expect(state.canContinue).toBe(true);

    expect(state.continueGame()).toBe(true);
    expect(state.isPlaying).toBe(true);
  });

  it('transiciona a victoria desde partida activa, deshabilita pausa y desactiva Continuar', () => {
    const state = new ScreenState();

    // No puede ganar desde el menú
    expect(state.winGame()).toBe(false);

    state.startNewGame();
    expect(state.winGame()).toBe(true);
    expect(state.isVictory).toBe(true);
    expect(state.isPlaying).toBe(false);
    expect(state.canContinue).toBe(false);

    // No se puede pausar en la pantalla de victoria
    expect(state.togglePause()).toBe(false);

    // Volver al menú tras ganar mantiene Continuar deshabilitado
    expect(state.returnToMenu()).toBe(true);
    expect(state.isMenu).toBe(true);
    expect(state.canContinue).toBe(false);
    expect(state.continueGame()).toBe(false);
  });

  it('transiciona a Game Over desde partida activa, bloquea pausa y desactiva Continuar', () => {
    const state = new ScreenState();

    expect(state.loseGame()).toBe(false);

    state.startNewGame();
    expect(state.loseGame()).toBe(true);
    expect(state.isGameOver).toBe(true);
    expect(state.isPlaying).toBe(false);
    expect(state.canContinue).toBe(false);
    expect(state.togglePause()).toBe(false);

    expect(state.returnToMenu()).toBe(true);
    expect(state.isMenu).toBe(true);
    expect(state.canContinue).toBe(false);
  });
});
