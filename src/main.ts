import './styles/tokens.css';
import './styles/base.css';
import './styles/title-screen.css';
import type { MapDocument } from './core/map-editor';
import { KymosTitleScene } from './scenes/title';
import type { DevEditorView } from './ui/dev-editor/dev-editor.view';
import type { DevLauncherView } from './ui/dev-editor/dev-launcher';
import { initTitleMenu } from './ui/title-menu/title-menu.controller';
import type { WorldView } from './ui/world/world.view';

type AppView = 'title' | 'world' | 'dev-launcher' | 'dev-editor';

function bootstrap(): void {
  const titleScreen = document.getElementById('title-screen');
  const worldRoot = document.getElementById('world-root');
  const devEditorRoot = document.getElementById('dev-editor-root');
  const devModeBtn = document.getElementById('btn-dev-mode');
  const titleCanvas = document.getElementById('title-scene-canvas');

  const titleScene =
    titleCanvas instanceof HTMLCanvasElement ? new KymosTitleScene(titleCanvas) : null;
  let activeView: AppView = 'title';

  let worldView: WorldView | null = null;
  let isLoadingWorld = false;
  let disposeDevViewsRef: () => void = () => {};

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

  const showTitleView = (): void => {
    disposeWorldView();
    disposeDevViewsRef();
    devEditorRoot?.classList.add('hidden');
    titleScreen?.classList.remove('hidden');
    activeView = 'title';
    titleScene?.start();

    if (window.location.hash === '#dev') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  const showWorldView = async (): Promise<void> => {
    if (!worldRoot || isLoadingWorld) return;
    isLoadingWorld = true;
    disposeDevViewsRef();
    disposeWorldView();
    titleScene?.stop();
    titleScreen?.classList.add('hidden');
    devEditorRoot?.classList.add('hidden');
    worldRoot.classList.remove('hidden');
    worldRoot.innerHTML = `
      <div class="world-loading-overlay">
        <span>✦ Abriendo el Valle de Kymos...</span>
        <span class="world-loading-sub">Preparando terreno, cabaña y caminos</span>
      </div>
    `;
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
        onExitToTitle: showTitleView,
      });
    } catch {
      showTitleView();
    } finally {
      isLoadingWorld = false;
    }
  };

  initTitleMenu({
    isActive: () => activeView === 'title',
    onAction: (action) => {
      if (action === 'nueva-partida') {
        void showWorldView();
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
    };
    disposeDevViewsRef = disposeDevViews;

    const showDevEditorView = async (
      initialMap: MapDocument,
      isNew = false
    ): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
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

    const showDevLauncherView = async (): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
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

    devModeBtn?.classList.remove('hidden');
    devModeBtn?.addEventListener('click', () => {
      void showDevLauncherView();
    });

    if (window.location.hash === '#dev') {
      void showDevLauncherView();
    } else {
      titleScene?.start();
    }
    return;
  }

  // En Producción: eliminamos del DOM cualquier rastro del Modo Desarrollador e ignoramos #dev
  devModeBtn?.remove();
  devEditorRoot?.remove();
  if (window.location.hash === '#dev') {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  titleScene?.start();
}

bootstrap();
