import './style.css';
import { drawCharacter } from './character-art';
import { CHARACTERS } from './characters';
import {
  isFullscreenActive,
  isFullscreenSupported,
  onFullscreenChange,
  shouldPromptLandscape,
  toggleFullscreen,
} from './fullscreen';
import { Game } from './game';
import { formatTime } from './records';
import { TouchJoystickController } from './touch-joystick';
import type { CharacterId, HudState, WinRecord } from './types';

function getRequiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`No se encontró el elemento requerido #${id} en el DOM.`);
  }
  return element as T;
}

const appEl = document.querySelector<HTMLElement>('.app');
const canvas = getRequiredElement<HTMLCanvasElement>('game-canvas');

// Controles táctiles móviles, orientación y pantalla completa
const mobileTouchPadEl = getRequiredElement<HTMLElement>('mobile-touch-pad');
const floatingJoystickEl = getRequiredElement<HTMLDivElement>('floating-joystick');
const floatingJoystickKnobEl = getRequiredElement<HTMLDivElement>('floating-joystick-knob');
const dockedJoystickEl = getRequiredElement<HTMLDivElement>('docked-joystick');
const dockedJoystickKnobEl = getRequiredElement<HTMLDivElement>('docked-joystick-knob');
const rotateOverlayEl = getRequiredElement<HTMLDivElement>('rotate-overlay');
const rotateFullscreenBtn = getRequiredElement<HTMLButtonElement>('btn-rotate-fullscreen');
const hudFullscreenBtn = getRequiredElement<HTMLButtonElement>('btn-fullscreen');
const menuFullscreenBtn = getRequiredElement<HTMLButtonElement>('btn-menu-fullscreen');

// HUD de partida
const hudTopEl = getRequiredElement<HTMLDivElement>('hud-top');
const hudBottomEl = getRequiredElement<HTMLDivElement>('hud-bottom');
const scoreEl = getRequiredElement<HTMLSpanElement>('hud-score');
const targetScoreEl = getRequiredElement<HTMLSpanElement>('hud-target');
const timeEl = getRequiredElement<HTMLSpanElement>('hud-time');
const livesEl = getRequiredElement<HTMLSpanElement>('hud-lives');
const powerupsEl = getRequiredElement<HTMLDivElement>('hud-powerups');
const collectedEl = getRequiredElement<HTMLSpanElement>('hud-collected');
const fpsEl = getRequiredElement<HTMLSpanElement>('hud-fps');
const pauseOverlayEl = getRequiredElement<HTMLDivElement>('pause-overlay');
const pauseBtn = getRequiredElement<HTMLButtonElement>('btn-pause');
const resumeBtn = getRequiredElement<HTMLButtonElement>('btn-resume');
const resetBtn = getRequiredElement<HTMLButtonElement>('btn-reset');

// Menú principal y subpantallas ("Personaje", "Récords", "Ajustes" y "Cómo jugar")
const menuOverlayEl = getRequiredElement<HTMLDivElement>('menu-overlay');
const unlockAudioBtn = getRequiredElement<HTMLButtonElement>('btn-unlock-audio');
const menuMainViewEl = getRequiredElement<HTMLElement>('menu-main-view');
const menuCharacterViewEl = getRequiredElement<HTMLElement>('menu-character-view');
const characterGridEl = getRequiredElement<HTMLDivElement>('character-grid');
const characterBackBtn = getRequiredElement<HTMLButtonElement>('btn-character-back');
const characterPlayBtn = getRequiredElement<HTMLButtonElement>('btn-character-play');
const menuRecordsViewEl = getRequiredElement<HTMLElement>('menu-records-view');
const menuSettingsViewEl = getRequiredElement<HTMLElement>('menu-settings-view');
const menuHowToViewEl = getRequiredElement<HTMLElement>('menu-howto-view');
const menuBestTimeEl = getRequiredElement<HTMLElement>('menu-best-time');
const menuRecordsListEl = getRequiredElement<HTMLOListElement>('menu-records-list');
const menuRecordsEmptyEl = getRequiredElement<HTMLParagraphElement>('menu-records-empty');
const startBtn = getRequiredElement<HTMLButtonElement>('btn-start');
const continueBtn = getRequiredElement<HTMLButtonElement>('btn-continue');
const recordsBtn = getRequiredElement<HTMLButtonElement>('btn-records');
const recordsBackBtn = getRequiredElement<HTMLButtonElement>('btn-records-back');
const settingsBtn = getRequiredElement<HTMLButtonElement>('btn-settings');
const settingsResetBtn = getRequiredElement<HTMLButtonElement>('btn-settings-reset');
const settingsBackBtn = getRequiredElement<HTMLButtonElement>('btn-settings-back');
const sfxSlider = getRequiredElement<HTMLInputElement>('slider-sfx');
const sfxVolumeLabel = getRequiredElement<HTMLSpanElement>('label-sfx-volume');
const testSfxBtn = getRequiredElement<HTMLButtonElement>('btn-test-sfx');
const musicSlider = getRequiredElement<HTMLInputElement>('slider-music');
const musicVolumeLabel = getRequiredElement<HTMLSpanElement>('label-music-volume');
const howToPlayBtn = getRequiredElement<HTMLButtonElement>('btn-how-to-play');
const howToBackBtn = getRequiredElement<HTMLButtonElement>('btn-howto-back');

// Pantalla de victoria
const victoryOverlayEl = getRequiredElement<HTMLDivElement>('victory-overlay');
const victoryNewBestEl = getRequiredElement<HTMLSpanElement>('victory-new-best');
const victoryScoreEl = getRequiredElement<HTMLElement>('victory-score');
const victoryTimeEl = getRequiredElement<HTMLElement>('victory-time');
const victoryBestTimeEl = getRequiredElement<HTMLElement>('victory-best-time');
const victoryRecordsListEl = getRequiredElement<HTMLUListElement>('victory-records-list');
const playAgainBtn = getRequiredElement<HTMLButtonElement>('btn-play-again');
const victoryMenuBtn = getRequiredElement<HTMLButtonElement>('btn-victory-menu');

// Pantalla de Game Over
const gameOverOverlayEl = getRequiredElement<HTMLDivElement>('gameover-overlay');
const gameOverScoreEl = getRequiredElement<HTMLElement>('gameover-score');
const gameOverTimeEl = getRequiredElement<HTMLElement>('gameover-time');
const gameOverCollectedEl = getRequiredElement<HTMLElement>('gameover-collected');
const gameOverRetryBtn = getRequiredElement<HTMLButtonElement>('btn-gameover-retry');
const gameOverMenuBtn = getRequiredElement<HTMLButtonElement>('btn-gameover-menu');

let lastRenderedRecordsRef: readonly WinRecord[] | null = null;
let lastRenderedTopRecordsRef: readonly WinRecord[] | null = null;
let isGamePlaying = false;
let isPortraitBlocked = false;
let touchJoystick: TouchJoystickController | null = null;
const characterCards = new Map<CharacterId, HTMLButtonElement>();

function isTouchCapableDevice(): boolean {
  return (
    window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
    navigator.maxTouchPoints > 0
  );
}

function updateFullscreenButtons(active: boolean): void {
  const supported = isFullscreenSupported();
  document.body.classList.toggle('is-fullscreen', active);

  hudFullscreenBtn.classList.toggle('hidden', !supported);
  menuFullscreenBtn.classList.toggle('hidden', !supported);
  rotateFullscreenBtn.classList.toggle('hidden', !supported);

  hudFullscreenBtn.textContent = active ? '✕' : '⛶';
  hudFullscreenBtn.title = active ? 'Salir de pantalla completa (F)' : 'Pantalla completa (F)';
  hudFullscreenBtn.setAttribute('aria-label', hudFullscreenBtn.title);

  menuFullscreenBtn.textContent = active ? '✕ Salir de pantalla completa' : '⛶ Pantalla completa';
}

function initCharacterSelector(
  onSelect: (id: CharacterId) => void,
  onStart: (id: CharacterId) => void
): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const logicalSize = 60;

  for (const character of CHARACTERS) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'character-card';
    card.setAttribute('role', 'radio');
    card.setAttribute('aria-checked', 'false');
    card.style.setProperty('--character-accent', character.accentColor);

    const previewCanvas = document.createElement('canvas');
    previewCanvas.className = 'character-preview';
    previewCanvas.width = Math.round(logicalSize * dpr);
    previewCanvas.height = Math.round(logicalSize * dpr);

    const previewCtx = previewCanvas.getContext('2d');
    if (previewCtx) {
      previewCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      previewCtx.save();
      previewCtx.translate(logicalSize / 2, logicalSize / 2);
      previewCtx.rotate(-Math.PI / 4);
      drawCharacter(previewCtx, character.id, 21, 0);
      previewCtx.restore();
    }

    const info = document.createElement('span');
    info.className = 'character-info';

    const speciesEl = document.createElement('span');
    speciesEl.className = 'character-species';
    speciesEl.textContent = character.species;

    const nameEl = document.createElement('span');
    nameEl.className = 'character-name';
    nameEl.textContent = character.name;

    const taglineEl = document.createElement('span');
    taglineEl.className = 'character-tagline';
    taglineEl.textContent = character.tagline;

    info.append(speciesEl, nameEl, taglineEl);
    card.append(previewCanvas, info);

    card.addEventListener('click', () => {
      card.blur();
      onSelect(character.id);
    });
    card.addEventListener('dblclick', () => {
      card.blur();
      onStart(character.id);
    });

    characterCards.set(character.id, card);
    characterGridEl.append(card);
  }
}

function renderTopRecordsList(topRecords: readonly WinRecord[]): void {
  if (topRecords === lastRenderedTopRecordsRef) {
    return;
  }
  lastRenderedTopRecordsRef = topRecords;
  menuRecordsListEl.replaceChildren();

  const hasRecords = topRecords.length > 0;
  menuRecordsEmptyEl.classList.toggle('hidden', hasRecords);
  menuRecordsListEl.classList.toggle('hidden', !hasRecords);

  topRecords.slice(0, 5).forEach((record, index) => {
    const position = index + 1;
    const li = document.createElement('li');
    li.className =
      position <= 3 ? `top-record-row top-record-row-${position}` : 'top-record-row';

    const rankEl = document.createElement('span');
    rankEl.className = 'top-record-rank';
    rankEl.textContent = `#${position}`;

    // Tiempo en primer lugar, puntaje luego
    const timeSpan = document.createElement('span');
    timeSpan.className = 'top-record-time';
    timeSpan.textContent = formatTime(record.timeSeconds);

    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'top-record-score';
    scoreSpan.textContent = `${record.score} pts`;

    li.append(rankEl, timeSpan, scoreSpan);
    menuRecordsListEl.append(li);
  });
}

function renderWinRecordsList(records: readonly WinRecord[]): void {
  if (records === lastRenderedRecordsRef) {
    return;
  }
  lastRenderedRecordsRef = records;
  victoryRecordsListEl.replaceChildren();

  const visibleRecords = records.slice(0, 5);
  visibleRecords.forEach((record, index) => {
    const li = document.createElement('li');
    li.className = index === 0 ? 'records-item records-item-latest' : 'records-item';

    const rankEl = document.createElement('span');
    rankEl.className = 'records-rank';
    rankEl.textContent = index === 0 ? 'Actual' : `#${index + 1}`;

    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'records-score';
    scoreSpan.textContent = `${record.score} pts`;

    const timeSpan = document.createElement('span');
    timeSpan.className = 'records-time';
    timeSpan.textContent = formatTime(record.timeSeconds);

    li.append(rankEl, scoreSpan, timeSpan);
    victoryRecordsListEl.append(li);
  });
}

function renderLives(lives: number, maxLives: number): void {
  livesEl.replaceChildren();
  for (let i = 0; i < maxLives; i++) {
    const heart = document.createElement('span');
    heart.className = i < lives ? 'heart-full' : 'heart-empty';
    heart.textContent = '❤';
    livesEl.append(heart);
  }
  livesEl.setAttribute('aria-label', `${lives} de ${maxLives} vidas restantes`);
}

function renderActivePowerUps(hud: HudState): void {
  const { shield, magnetRemaining, speedRemaining } = hud.activePowerUps;
  powerupsEl.replaceChildren();

  if (shield) {
    const badge = document.createElement('span');
    badge.className = 'powerup-pill powerup-pill-shield';
    badge.textContent = '🛡 Escudo';
    powerupsEl.append(badge);
  }

  if (magnetRemaining > 0) {
    const badge = document.createElement('span');
    badge.className = 'powerup-pill powerup-pill-magnet';
    badge.textContent = `🧲 Imán ${magnetRemaining.toFixed(1)}s`;
    powerupsEl.append(badge);
  }

  if (speedRemaining > 0) {
    const badge = document.createElement('span');
    badge.className = 'powerup-pill powerup-pill-speed';
    badge.textContent = `⚡ Turbo ${speedRemaining.toFixed(1)}s`;
    powerupsEl.append(badge);
  }

  powerupsEl.classList.toggle('hidden', powerupsEl.childElementCount === 0);
}

function renderHud(hud: HudState): void {
  const inMenu = hud.screen === 'menu';
  const inVictory = hud.screen === 'victory';
  const inGameOver = hud.screen === 'gameover';
  isGamePlaying = hud.screen === 'playing';
  const formattedTime = formatTime(hud.elapsedTime);
  const formattedBestTime = hud.bestTimeSeconds !== null ? formatTime(hud.bestTimeSeconds) : '--:--.-';

  if (!isGamePlaying) {
    touchJoystick?.reset();
  }

  scoreEl.textContent = String(hud.score);
  targetScoreEl.textContent = String(hud.targetScore);
  timeEl.textContent = formattedTime;
  collectedEl.textContent = String(hud.collected);
  fpsEl.textContent = `${hud.fps} FPS`;
  menuBestTimeEl.textContent = formattedBestTime;
  renderLives(hud.lives, hud.maxLives);
  renderActivePowerUps(hud);

  // Visibilidad de capas según pantalla activa
  menuOverlayEl.classList.toggle('hidden', !inMenu);
  unlockAudioBtn.classList.toggle('hidden', !hud.audioBlocked);
  victoryOverlayEl.classList.toggle('hidden', !inVictory);
  gameOverOverlayEl.classList.toggle('hidden', !inGameOver);
  hudTopEl.classList.toggle('hidden', inMenu);
  hudBottomEl.classList.toggle('hidden', inMenu || inVictory || inGameOver);
  mobileTouchPadEl.classList.toggle('hidden', !isGamePlaying);
  appEl?.classList.toggle('is-playing-touch', isGamePlaying);

  // Vistas internas del menú
  menuMainViewEl.classList.toggle('hidden', hud.menuView !== 'main');
  menuCharacterViewEl.classList.toggle('hidden', hud.menuView !== 'character-select');
  menuRecordsViewEl.classList.toggle('hidden', hud.menuView !== 'records');
  menuSettingsViewEl.classList.toggle('hidden', hud.menuView !== 'settings');
  menuHowToViewEl.classList.toggle('hidden', hud.menuView !== 'how-to-play');

  // Estado visual de la tarjeta seleccionada en el selector de personajes
  characterCards.forEach((card, id) => {
    const selected = id === hud.selectedCharacter;
    card.classList.toggle('is-selected', selected);
    card.setAttribute('aria-checked', String(selected));
  });

  // Sincronización de sliders de volumen en Ajustes
  const sfxPercent = Math.round(hud.audioSettings.sfxVolume * 100);
  const musicPercent = Math.round(hud.audioSettings.musicVolume * 100);
  sfxSlider.value = String(sfxPercent);
  sfxVolumeLabel.textContent = `${sfxPercent}%`;
  musicSlider.value = String(musicPercent);
  musicVolumeLabel.textContent = `${musicPercent}%`;

  if (inMenu && hud.menuView === 'records') {
    renderTopRecordsList(hud.topRecords);
  }

  // Habilitación dinámica de "Continuar Juego"
  continueBtn.disabled = !hud.canContinue;
  continueBtn.title = hud.canContinue ? 'Reanudar partida en curso' : 'No hay una partida en curso';

  // Pausa
  pauseBtn.textContent = hud.paused ? 'Reanudar' : 'Pausar';
  pauseOverlayEl.classList.toggle('hidden', !hud.paused);

  // Victoria y registros
  if (inVictory) {
    victoryScoreEl.textContent = String(hud.score);
    victoryTimeEl.textContent = formattedTime;
    victoryBestTimeEl.textContent = formattedBestTime;
    victoryNewBestEl.classList.toggle('hidden', !hud.isNewBestTime);
    renderWinRecordsList(hud.winRecords);
  }

  // Game Over
  if (inGameOver) {
    gameOverScoreEl.textContent = `${hud.score} / ${hud.targetScore}`;
    gameOverTimeEl.textContent = formattedTime;
    gameOverCollectedEl.textContent = String(hud.collected);
  }
}

const handleToggleFullscreen = (): void => {
  void toggleFullscreen(document.documentElement, document, isTouchCapableDevice());
};

const game = new Game(canvas, renderHud, {}, handleToggleFullscreen);

function syncOrientationPrompt(): void {
  const touchDevice = isTouchCapableDevice();
  document.body.classList.toggle('is-touch-device', touchDevice);

  const needsLandscape = shouldPromptLandscape(
    window.innerWidth,
    window.innerHeight,
    touchDevice
  );
  isPortraitBlocked = needsLandscape;
  rotateOverlayEl.classList.toggle('hidden', !needsLandscape);

  if (needsLandscape) {
    touchJoystick?.reset();
    game.pauseIfPlaying();
  }
}

updateFullscreenButtons(isFullscreenActive());
onFullscreenChange((active) => {
  updateFullscreenButtons(active);
  syncOrientationPrompt();
});
window.addEventListener('resize', syncOrientationPrompt);
window.addEventListener('orientationchange', syncOrientationPrompt);
syncOrientationPrompt();

hudFullscreenBtn.addEventListener('click', () => {
  hudFullscreenBtn.blur();
  handleToggleFullscreen();
});

menuFullscreenBtn.addEventListener('click', () => {
  menuFullscreenBtn.blur();
  handleToggleFullscreen();
});

rotateFullscreenBtn.addEventListener('click', () => {
  rotateFullscreenBtn.blur();
  handleToggleFullscreen();
});

touchJoystick = new TouchJoystickController(
  {
    canvasSurface: canvas,
    portraitPadSurface: mobileTouchPadEl,
    floatingJoystickEl,
    floatingKnobEl: floatingJoystickKnobEl,
    dockedJoystickEl,
    dockedKnobEl: dockedJoystickKnobEl,
  },
  (vector) => game.setTouchMovement(vector),
  () => isGamePlaying && !isPortraitBlocked
);

initCharacterSelector(
  (id) => game.selectCharacter(id),
  (id) => game.startNewGame(id)
);

// Asegura que el estado seleccionado inicial se refleje tras construir las tarjetas
characterCards.forEach((card, id) => {
  const isDefault = id === CHARACTERS[0].id;
  card.classList.toggle('is-selected', isDefault);
  card.setAttribute('aria-checked', String(isDefault));
});

unlockAudioBtn.addEventListener('click', () => {
  unlockAudioBtn.blur();
  game.unlockAudio();
});

startBtn.addEventListener('click', () => {
  startBtn.blur();
  game.openCharacterSelect();
});

characterBackBtn.addEventListener('click', () => {
  characterBackBtn.blur();
  game.closeMenuSubView();
});

characterPlayBtn.addEventListener('click', () => {
  characterPlayBtn.blur();
  game.startNewGame();
});

continueBtn.addEventListener('click', () => {
  continueBtn.blur();
  game.continueGame();
});

recordsBtn.addEventListener('click', () => {
  recordsBtn.blur();
  game.openRecords();
});

recordsBackBtn.addEventListener('click', () => {
  recordsBackBtn.blur();
  game.closeMenuSubView();
});

settingsBtn.addEventListener('click', () => {
  settingsBtn.blur();
  game.openSettings();
});

sfxSlider.addEventListener('input', () => {
  game.setSfxVolume(Number(sfxSlider.value) / 100);
});

sfxSlider.addEventListener('change', () => {
  game.previewSfx();
});

testSfxBtn.addEventListener('click', () => {
  testSfxBtn.blur();
  game.previewSfx();
});

musicSlider.addEventListener('input', () => {
  game.setMusicVolume(Number(musicSlider.value) / 100);
});

settingsResetBtn.addEventListener('click', () => {
  settingsResetBtn.blur();
  game.resetAudioSettings();
});

settingsBackBtn.addEventListener('click', () => {
  settingsBackBtn.blur();
  game.closeMenuSubView();
});

howToPlayBtn.addEventListener('click', () => {
  howToPlayBtn.blur();
  game.openHowToPlay();
});

howToBackBtn.addEventListener('click', () => {
  howToBackBtn.blur();
  game.closeMenuSubView();
});

pauseBtn.addEventListener('click', () => {
  pauseBtn.blur();
  game.togglePause();
});

resumeBtn.addEventListener('click', () => {
  resumeBtn.blur();
  game.togglePause();
});

resetBtn.addEventListener('click', () => {
  resetBtn.blur();
  game.reset();
});

playAgainBtn.addEventListener('click', () => {
  playAgainBtn.blur();
  game.startNewGame();
});

victoryMenuBtn.addEventListener('click', () => {
  victoryMenuBtn.blur();
  game.returnToMenu();
});

gameOverRetryBtn.addEventListener('click', () => {
  gameOverRetryBtn.blur();
  game.startNewGame();
});

gameOverMenuBtn.addEventListener('click', () => {
  gameOverMenuBtn.blur();
  game.returnToMenu();
});

game.start();
