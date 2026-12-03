import './style.css';
import {
  isFullscreenActive,
  isFullscreenSupported,
  onFullscreenChange,
  toggleFullscreen,
} from './fullscreen';
import { KymosTitleScene } from './title-scene';

const MENU_MESSAGES: Record<string, string> = {
  'nueva-partida': 'Próximamente · Aquí comenzará tu primer viaje por el valle de Kymos',
  continuar: 'Próximamente · Guardado local y sincronización en la nube',
  cuenta: 'Próximamente · Acceso con Google y Email vía Supabase Auth',
  ajustes: 'Próximamente · Audio, controles y preferencias visuales',
  acerca: 'Kymos v0.1.0 · Un mundo tranquilo de granja, magia y relatos literarios',
};

function bootstrapTitleScreen(): void {
  const canvas = document.getElementById('title-scene-canvas');
  if (canvas instanceof HTMLCanvasElement) {
    const scene = new KymosTitleScene(canvas);
    scene.start();
  }

  const fullscreenBtn = document.getElementById('btn-fullscreen');
  if (fullscreenBtn instanceof HTMLButtonElement) {
    if (!isFullscreenSupported()) {
      fullscreenBtn.classList.add('hidden');
    } else {
      const syncFullscreenLabel = (active: boolean): void => {
        const label = fullscreenBtn.querySelector('.top-pill-label');
        if (label) {
          label.textContent = active ? 'Salir pantalla completa' : 'Pantalla completa';
        }
        fullscreenBtn.setAttribute(
          'aria-label',
          active ? 'Salir de pantalla completa' : 'Activar pantalla completa'
        );
      };

      syncFullscreenLabel(isFullscreenActive());
      onFullscreenChange(syncFullscreenLabel);

      fullscreenBtn.addEventListener('click', () => {
        void toggleFullscreen(document.documentElement, document, false);
      });
    }
  }

  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-menu-action]'));
  const toastEl = document.getElementById('menu-toast');
  let toastTimeout: number | undefined;
  let selectedIndex = 0;

  const showToast = (message: string): void => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimeout !== undefined) {
      window.clearTimeout(toastTimeout);
    }
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3200);
  };

  const setSelected = (index: number): void => {
    if (buttons.length === 0) return;
    selectedIndex = (index + buttons.length) % buttons.length;
    buttons.forEach((btn, idx) => {
      btn.classList.toggle('is-selected', idx === selectedIndex);
    });
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => setSelected(idx));
    btn.addEventListener('focus', () => setSelected(idx));
    btn.addEventListener('click', () => {
      setSelected(idx);
      const action = btn.dataset.menuAction ?? '';
      showToast(MENU_MESSAGES[action] ?? 'Próximamente en Kymos');
    });
  });

  setSelected(0);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      setSelected(selectedIndex + 1);
      buttons[selectedIndex]?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      event.preventDefault();
      setSelected(selectedIndex - 1);
      buttons[selectedIndex]?.focus();
    } else if (event.key === 'f' || event.key === 'F') {
      if (isFullscreenSupported()) {
        event.preventDefault();
        void toggleFullscreen(document.documentElement, document, false);
      }
    }
  });
}

bootstrapTitleScreen();
