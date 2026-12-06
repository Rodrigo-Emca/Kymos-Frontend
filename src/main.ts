import './styles/tokens.css';
import './styles/base.css';
import './styles/title-screen.css';
import { KymosTitleScene } from './scenes/title';
import type { DevEditorView } from './ui/dev-editor/dev-editor.view';
import { initTitleMenu } from './ui/title-menu/title-menu.controller';

type AppView = 'title' | 'dev-editor';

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
    let devEditorView: DevEditorView | null = null;
    let isLoadingDevEditor = false;

    const showTitleView = (): void => {
      if (devEditorView) {
        devEditorView.dispose();
        devEditorView = null;
      }
      devEditorRoot?.classList.add('hidden');
      titleScreen?.classList.remove('hidden');
      activeView = 'title';
      titleScene?.start();

      if (window.location.hash === '#dev') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    };

    const showDevEditorView = async (): Promise<void> => {
      if (!devEditorRoot || isLoadingDevEditor) return;
      isLoadingDevEditor = true;
      titleScene?.stop();
      titleScreen?.classList.add('hidden');
      devEditorRoot.classList.remove('hidden');
      activeView = 'dev-editor';

      try {
        if (!devEditorView) {
          await import('./styles/dev-editor.css');
          const { DevEditorView: DevEditorViewClass } = await import(
            './ui/dev-editor/dev-editor.view'
          );
          if (activeView !== 'dev-editor') return;
          devEditorView = new DevEditorViewClass({
            root: devEditorRoot,
            onExit: showTitleView,
          });
        }

        if (window.location.hash !== '#dev') {
          window.history.replaceState(
            null,
            '',
            `${window.location.pathname}${window.location.search}#dev`
          );
        }
      } finally {
        isLoadingDevEditor = false;
      }
    };

    devModeBtn?.classList.remove('hidden');
    devModeBtn?.addEventListener('click', () => {
      void showDevEditorView();
    });

    if (window.location.hash === '#dev') {
      void showDevEditorView();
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
