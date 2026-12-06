import './styles/tokens.css';
import './styles/base.css';
import './styles/title-screen.css';
import type { MapDocument } from './core/map-editor';
import { KymosTitleScene } from './scenes/title';
import type { DevEditorView } from './ui/dev-editor/dev-editor.view';
import type { DevLauncherView } from './ui/dev-editor/dev-launcher';
import { initTitleMenu } from './ui/title-menu/title-menu.controller';

type AppView = 'title' | 'dev-launcher' | 'dev-editor';

function bootstrap(): void {
  const titleScreen = document.getElementById('title-screen');
  const devEditorRoot = document.getElementById('dev-editor-root');
  const devModeBtn = document.getElementById('btn-dev-mode');
  const titleCanvas = document.getElementById('title-scene-canvas');

  const titleScene =
    titleCanvas instanceof HTMLCanvasElement ? new KymosTitleScene(titleCanvas) : null;
  let activeView: AppView = 'title';

  initTitleMenu({ isActive: () => activeView === 'title' });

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

    const showTitleView = (): void => {
      disposeDevViews();
      devEditorRoot?.classList.add('hidden');
      titleScreen?.classList.remove('hidden');
      activeView = 'title';
      titleScene?.start();

      if (window.location.hash === '#dev') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    const showDevEditorView = async (
      initialMap: MapDocument,
      isNew = false
    ): Promise<void> => {
      if (!devEditorRoot || isLoadingDevModule) return;
      isLoadingDevModule = true;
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
