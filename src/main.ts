import './styles/tokens.css';
import './styles/base.css';
import './styles/title-screen.css';
import { CharacterProfileStore, type PlayerCharacterProfile } from './core/characters';
import type { MapDocument } from './core/map-editor';
import { KymosTitleScene } from './scenes/title';
import type { CharacterOnboardingController } from './ui/character-creator/character-onboarding.controller';
import { mountGlobalFullscreenButton } from './ui/common/global-fullscreen-button';
import { runScreenTransition } from './ui/common/screen-transition';
import type { DevCharactersView } from './ui/dev-editor/dev-characters.view';
import type { DevEditorView } from './ui/dev-editor/dev-editor.view';
import type { DevLauncherView } from './ui/dev-editor/dev-launcher';
import type { DevQuizView } from './ui/dev-editor/dev-quiz.view';
import type { DevWorldView } from './ui/dev-editor/dev-world.view';
import { TitleSettingsModal } from './ui/title-menu/settings-modal';
import { initTitleMenu } from './ui/title-menu/title-menu.controller';
import type { WorldView } from './ui/world/world.view';

type AppView =
  | 'title'
  | 'character-creator'
  | 'world'
  | 'dev-launcher'
  | 'dev-editor'
  | 'dev-characters'
  | 'dev-quiz'
  | 'dev-world';

function bootstrap(): void {
  const titleScreen = document.getElementById('title-screen');
  const characterCreatorRoot = document.getElementById('character-creator-root');
  const worldRoot = document.getElementById('world-root');
  const devEditorRoot = document.getElementById('dev-editor-root');
  const titleCanvas = document.getElementById('title-scene-canvas');

  // Botón global ⛶ en esquina superior derecha en TODAS las pantallas (T-035)
  mountGlobalFullscreenButton();

  const profileStore = new CharacterProfileStore();
  const titleScene =
    titleCanvas instanceof HTMLCanvasElement ? new KymosTitleScene(titleCanvas) : null;
  let activeView: AppView = 'title';

  const syncTitleSavedProfileUi = (): void => {
    const saved = profileStore.loadActiveProfile();

    const chip = document.getElementById('continue-traveler-chip');
    if (!chip) return;
    if (!saved) {
      chip.classList.add('hidden');
      chip.replaceChildren();
      return;
    }

    const img = document.createElement('img');
    img.src = saved.portraitUrl;
    img.alt = saved.latinSpeciesName;
    img.width = 24;
    img.height = 24;
    img.draggable = false;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'continue-traveler-name';
    nameSpan.textContent = saved.name;

    chip.replaceChildren(img, nameSpan);
    chip.title = `${saved.name} · ${saved.latinSpeciesName}`;
    chip.classList.remove('hidden');
  };

  syncTitleSavedProfileUi();

  let characterCreatorView: CharacterOnboardingController | null = null;
  let worldView: WorldView | null = null;
  let isLoadingCreator = false;
  let isLoadingWorld = false;
  let disposeDevViewsRef: () => void = () => {};
  let openDevLauncherRef: (() => void) | undefined;
  let titleSettingsModal: TitleSettingsModal | null = null;

  const disposeCharacterCreatorView = (): void => {
    if (characterCreatorView) {
      characterCreatorView.dispose();
      characterCreatorView = null;
    }
    if (characterCreatorRoot) {
      characterCreatorRoot.innerHTML = '';
      characterCreatorRoot.classList.add('hidden');
    }
  };

  const disposeWorldView = (): void => {
    if (worldView) {
      worldView.dispose();
      worldView = null;
    }
    if (worldRoot) {
      worldRoot.innerHTML = '';
      worldRoot.classList.add('hidden');
    }
  };

  const showTitleView = (useTransition = false): void => {
    const apply = (): void => {
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViewsRef();
      devEditorRoot?.classList.add('hidden');
      titleScreen?.classList.remove('hidden');
      activeView = 'title';
      syncTitleSavedProfileUi();
      titleScene?.start();

      if (
        window.location.hash === '#dev' ||
        window.location.hash === '#dev-characters' ||
        window.location.hash === '#dev-quiz' ||
        window.location.hash === '#dev-world'
      ) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    if (useTransition) {
      void runScreenTransition(apply);
      return;
    }
    apply();
  };

  const showWorldView = async (
    characterProfile?: PlayerCharacterProfile,
    worldOverrides?: { onExit?: () => void; exitLabel?: string; skipTransition?: boolean }
  ): Promise<void> => {
    if (!worldRoot || isLoadingWorld) return;
    isLoadingWorld = true;

    const mountWorld = async (): Promise<void> => {
      titleSettingsModal?.close();
      disposeCharacterCreatorView();
      disposeDevViewsRef();
      disposeWorldView();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot?.classList.add('hidden');
      worldRoot.classList.remove('hidden');
      const loadingOverlay = document.createElement('div');
      loadingOverlay.className = 'world-loading-overlay';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = '✦ Abriendo el Valle de Kymos...';
      const subSpan = document.createElement('span');
      subSpan.className = 'world-loading-sub';
      subSpan.textContent = characterProfile
        ? `${characterProfile.name} (${characterProfile.latinSpeciesName}) llega al valle`
        : 'Preparando terreno, cabaña y caminos';
      loadingOverlay.append(titleSpan, subSpan);
      worldRoot.replaceChildren(loadingOverlay);
      activeView = 'world';

      try {
        await import('./styles/world-hud.css');
        const [{ loadWorldMap }, { WorldView: WorldViewClass }] = await Promise.all([
          import('./core/world/map-loader'),
          import('./ui/world/world.view'),
        ]);

        const initialLoad = await loadWorldMap();
        if (activeView !== 'world') return;

        worldView = new WorldViewClass({
          root: worldRoot,
          initialLoad,
          characterProfile: characterProfile ?? profileStore.loadActiveProfile(),
          exitLabel: worldOverrides?.exitLabel,
          onExitToTitle: worldOverrides?.onExit ?? (() => showTitleView(true)),
        });
      } catch {
        showTitleView(false);
      }
    };

    try {
      if (worldOverrides?.skipTransition) {
        await mountWorld();
      } else {
        await runScreenTransition(mountWorld);
      }
    } finally {
      isLoadingWorld = false;
    }
  };

  const showCharacterCreatorView = async (overrides?: {
    onExit?: () => void;
    skipTransition?: boolean;
  }): Promise<void> => {
    if (!characterCreatorRoot || isLoadingCreator) return;
    isLoadingCreator = true;

    const mountCreator = async (): Promise<void> => {
      titleSettingsModal?.close();
      disposeDevViewsRef();
      disposeWorldView();
      disposeCharacterCreatorView();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot?.classList.add('hidden');
      characterCreatorRoot.classList.remove('hidden');
      activeView = 'character-creator';

      try {
        await import('./styles/character-creator.css');
        const { CharacterOnboardingController: OnboardingClass } = await import(
          './ui/character-creator/character-onboarding.controller'
        );
        if (activeView !== 'character-creator') return;

        characterCreatorView = new OnboardingClass({
          root: characterCreatorRoot,
          profileStore,
          onExitToTitle: overrides?.onExit ?? (() => showTitleView(true)),
          onConfirm: (profile) => {
            void showWorldView(profile);
          },
        });
      } catch {
        showTitleView(false);
      }
    };

    try {
      if (overrides?.skipTransition) {
        await mountCreator();
      } else {
        await runScreenTransition(mountCreator);
      }
    } finally {
      isLoadingCreator = false;
    }
  };

  const titleMenuHandle = initTitleMenu({
    isActive: () => activeView === 'title' && !titleSettingsModal?.isOpen(),
    onAction: (action) => {
      if (action === 'nueva-partida') {
        void showCharacterCreatorView();
        return true;
      }
      if (action === 'continuar') {
        const saved = profileStore.loadActiveProfile();
        if (saved) {
          void showWorldView(saved);
          return true;
        }
      }
      if (action === 'ajustes') {
        if (!titleSettingsModal) {
          titleSettingsModal = new TitleSettingsModal({
            onOpenDevMode: openDevLauncherRef,
            onNotify: (msg) => titleMenuHandle.showToast(msg),
          });
        }
        titleSettingsModal.open();
        return true;
      }
      return false;
    },
  });

  // El Modo Desarrollador / Editor de Mapas es EXCLUSIVO de desarrollo (import.meta.env.DEV).
  // En compilaciones de Producción, Vite elimina completamente esta rama y sus chunks del bundle.
  if (import.meta.env.DEV) {
    let devLauncherView: DevLauncherView | null = null;
    let devEditorView: DevEditorView | null = null;
    let devCharactersView: DevCharactersView | null = null;
    let devQuizView: DevQuizView | null = null;
    let devWorldView: DevWorldView | null = null;
    let isLoadingDevModule = false;

    const disposeDevViews = (): void => {
      if (devLauncherView) {
        devLauncherView.dispose();
        devLauncherView = null;
      }
      if (devEditorView) {
        devEditorView.dispose();
        devEditorView = null;
      }
      if (devCharactersView) {
        devCharactersView.dispose();
        devCharactersView = null;
      }
      if (devQuizView) {
        devQuizView.dispose();
        devQuizView = null;
      }
      if (devWorldView) {
        devWorldView.dispose();
        devWorldView = null;
      }
    };
    disposeDevViewsRef = disposeDevViews;

    const showDevEditorView = async (
      initialMap: MapDocument,
      isNew = false
    ): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViews();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-editor';

      try {
        await import('./styles/dev-editor.css');
        const { DevEditorView: DevEditorViewClass } = await import(
          './ui/dev-editor/dev-editor.view'
        );
        if (activeView !== 'dev-editor') return;
        devEditorView = new DevEditorViewClass({
          root: devEditorRoot,
          initialMap,
          initialDirty: isNew,
          onExit: showTitleView,
        });
      } finally {
        isLoadingDevModule = false;
      }
    };

    const showDevCharactersView = async (initialSelectedId?: string): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViews();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-characters';

      try {
        await Promise.all([
          import('./styles/dev-editor.css'),
          import('./styles/dev-characters.css'),
        ]);
        const { DevCharactersView: DevCharactersViewClass } = await import(
          './ui/dev-editor/dev-characters.view'
        );
        if (activeView !== 'dev-characters') return;
        devCharactersView = new DevCharactersViewClass({
          root: devEditorRoot,
          initialSelectedId,
          onBackToLauncher: () => {
            void showDevLauncherView();
          },
          onExitToTitle: showTitleView,
          onTestInWorld: (devProfile) => {
            void showWorldView(devProfile, {
              skipTransition: true,
              exitLabel: '← Volver al Editor de Personajes',
              onExit: () => {
                void showDevCharactersView(devProfile.speciesId);
              },
            });
          },
        });

        if (window.location.hash !== '#dev-characters') {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#dev-characters`
          );
        }
      } finally {
        isLoadingDevModule = false;
      }
    };

    const showDevQuizView = async (): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViews();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-quiz';

      try {
        await Promise.all([
          import('./styles/dev-editor.css'),
          import('./styles/dev-characters.css'),
          import('./styles/dev-quiz.css'),
        ]);
        const { DevQuizView: DevQuizViewClass } = await import('./ui/dev-editor/dev-quiz.view');
        if (activeView !== 'dev-quiz') return;
        devQuizView = new DevQuizViewClass({
          root: devEditorRoot,
          onBackToLauncher: () => {
            void showDevLauncherView();
          },
          onExitToTitle: showTitleView,
          onTestQuizLive: () => {
            void showCharacterCreatorView({
              onExit: () => {
                void showDevQuizView();
              },
            });
          },
        });

        if (window.location.hash !== '#dev-quiz') {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#dev-quiz`
          );
        }
      } finally {
        isLoadingDevModule = false;
      }
    };

    const showDevWorldView = async (): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViews();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-world';

      try {
        await Promise.all([
          import('./styles/dev-editor.css'),
          import('./styles/dev-characters.css'),
          import('./styles/dev-world.css'),
        ]);
        const { DevWorldView: DevWorldViewClass } = await import('./ui/dev-editor/dev-world.view');
        if (activeView !== 'dev-world') return;
        devWorldView = new DevWorldViewClass({
          root: devEditorRoot,
          onBackToLauncher: () => {
            void showDevLauncherView();
          },
          onExitToTitle: showTitleView,
        });

        if (window.location.hash !== '#dev-world') {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#dev-world`
          );
        }
      } finally {
        isLoadingDevModule = false;
      }
    };

    const showDevLauncherView = async (): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
      disposeCharacterCreatorView();
      disposeWorldView();
      disposeDevViews();
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-launcher';

      try {
        await import('./styles/dev-editor.css');
        const { DevLauncherView: DevLauncherViewClass } = await import(
          './ui/dev-editor/dev-launcher'
        );
        if (activeView !== 'dev-launcher') return;
        devLauncherView = new DevLauncherViewClass({
          root: devEditorRoot,
          onSelectMap: (selectedMap, opts) => {
            void showDevEditorView(selectedMap, Boolean(opts?.isNew));
          },
          onOpenCharacters: () => {
            void showDevCharactersView();
          },
          onOpenQuiz: () => {
            void showDevQuizView();
          },
          onOpenWorld: () => {
            void showDevWorldView();
          },
          onExit: showTitleView,
        });

        if (window.location.hash !== '#dev') {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#dev`
          );
        }
      } finally {
        isLoadingDevModule = false;
      }
    };

    openDevLauncherRef = () => {
      void showDevLauncherView();
    };

    if (window.location.hash === '#dev-characters') {
      void showDevCharactersView();
    } else if (window.location.hash === '#dev-quiz') {
      void showDevQuizView();
    } else if (window.location.hash === '#dev-world') {
      void showDevWorldView();
    } else if (window.location.hash === '#dev') {
      void showDevLauncherView();
    } else {
      titleScene?.start();
    }
    return;
  }

  // En Producción: eliminamos del DOM cualquier rastro del Modo Desarrollador e ignoramos #dev / #dev-characters / #dev-quiz / #dev-world
  devEditorRoot?.remove();
  if (
    window.location.hash === '#dev' ||
    window.location.hash === '#dev-characters' ||
    window.location.hash === '#dev-quiz' ||
    window.location.hash === '#dev-world'
  ) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  titleScene?.start();
}

bootstrap();
