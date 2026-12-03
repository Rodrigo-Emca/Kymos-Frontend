import type { GameScreen, MenuView } from './types';

export interface ScreenSnapshot {
  screen: GameScreen;
  menuView: MenuView;
  hasActiveSession: boolean;
  canContinue: boolean;
  paused: boolean;
}

/**
 * Máquina de estados pura para la navegación entre menú principal,
 * vista "Cómo jugar", partida activa, pausa y pantalla de victoria.
 */
export class ScreenState {
  private screen: GameScreen = 'menu';
  private menuView: MenuView = 'main';
  private hasActiveSession = false;

  public startNewGame(): void {
    this.screen = 'playing';
    this.menuView = 'main';
    this.hasActiveSession = true;
  }

  public continueGame(): boolean {
    if (!this.hasActiveSession) {
      return false;
    }
    this.screen = 'playing';
    this.menuView = 'main';
    return true;
  }

  public openCharacterSelect(): boolean {
    if (this.screen !== 'menu') {
      return false;
    }
    this.menuView = 'character-select';
    return true;
  }

  public openHowToPlay(): boolean {
    if (this.screen !== 'menu') {
      return false;
    }
    this.menuView = 'how-to-play';
    return true;
  }

  public openRecords(): boolean {
    if (this.screen !== 'menu') {
      return false;
    }
    this.menuView = 'records';
    return true;
  }

  public openSettings(): boolean {
    if (this.screen !== 'menu') {
      return false;
    }
    this.menuView = 'settings';
    return true;
  }

  public closeHowToPlay(): boolean {
    if (this.screen !== 'menu' || this.menuView !== 'how-to-play') {
      return false;
    }
    this.menuView = 'main';
    return true;
  }

  public closeMenuSubView(): boolean {
    if (this.screen !== 'menu' || this.menuView === 'main') {
      return false;
    }
    this.menuView = 'main';
    return true;
  }

  public togglePause(): boolean {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      return true;
    }
    if (this.screen === 'paused') {
      this.screen = 'playing';
      return true;
    }
    return false;
  }

  public winGame(): boolean {
    if (this.screen !== 'playing') {
      return false;
    }
    this.screen = 'victory';
    this.menuView = 'main';
    this.hasActiveSession = false;
    return true;
  }

  public loseGame(): boolean {
    if (this.screen !== 'playing') {
      return false;
    }
    this.screen = 'gameover';
    this.menuView = 'main';
    this.hasActiveSession = false;
    return true;
  }

  public returnToMenu(): boolean {
    if (this.screen === 'menu') {
      return false;
    }
    this.screen = 'menu';
    this.menuView = 'main';
    return true;
  }

  public get isPlaying(): boolean {
    return this.screen === 'playing';
  }

  public get isMenu(): boolean {
    return this.screen === 'menu';
  }

  public get isPaused(): boolean {
    return this.screen === 'paused';
  }

  public get isVictory(): boolean {
    return this.screen === 'victory';
  }

  public get isGameOver(): boolean {
    return this.screen === 'gameover';
  }

  public get canContinue(): boolean {
    return this.hasActiveSession;
  }

  public getSnapshot(): ScreenSnapshot {
    return {
      screen: this.screen,
      menuView: this.menuView,
      hasActiveSession: this.hasActiveSession,
      canContinue: this.hasActiveSession,
      paused: this.screen === 'paused',
    };
  }
}
