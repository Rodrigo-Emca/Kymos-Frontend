import type { TitleMenuAction } from '../../core/types';

const MENU_MESSAGES: Record<TitleMenuAction, string> = {
  'nueva-partida': 'Próximamente · Aquí comenzará tu primer viaje por el valle de Kymos',
  continuar: 'Próximamente · Guardado local y sincronización en la nube',
  cuenta: 'Próximamente · Acceso con Google y Email vía Supabase Auth',
  ajustes: 'Ajustes de audio, cámara y preferencias',
  acerca: 'Kymos v0.1.0 · Un mundo tranquilo de granja, magia y relatos literarios',
};

export interface TitleMenuOptions {
  isActive?: () => boolean;
  /**
   * Manejador opcional de acciones del menú. Si devuelve `true`, se considera
   * manejada y no se muestra el toast por defecto ("Próximamente").
   */
  onAction?: (action: TitleMenuAction) => boolean | void;
}

export interface TitleMenuHandle {
  showToast: (message: string) => void;
}

/**
 * Controlador desacoplado del menú de la pantalla inicial (mouse, toque, teclado y toast).
 */
export function initTitleMenu(options: TitleMenuOptions = {}): TitleMenuHandle {
  const isActive = options.isActive ?? (() => true);

  const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-menu-action]'));
  const toastEl = document.getElementById('menu-toast');
  let toastTimeout: number | undefined;
  let selectedIndex = 0;

  const showToast = (message: string): void => {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimeout !== undefined) window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3200);
  };

  const setSelected = (index: number): void => {
    if (buttons.length === 0) return;
    selectedIndex = (index + buttons.length) % buttons.length;
    buttons.forEach((btn, idx) => btn.classList.toggle('is-selected', idx === selectedIndex));
  };

  buttons.forEach((btn, idx) => {
    btn.addEventListener('mouseenter', () => setSelected(idx));
    btn.addEventListener('focus', () => setSelected(idx));
    btn.addEventListener('click', () => {
      setSelected(idx);
      const action = btn.dataset.menuAction as TitleMenuAction | undefined;
      if (action && options.onAction?.(action) === true) {
        return;
      }
      showToast((action && MENU_MESSAGES[action]) ?? 'Próximamente en Kymos');
    });
  });

  setSelected(0);

  window.addEventListener('keydown', (event) => {
    if (!isActive()) return;
    if (event.key === 'ArrowDown' || event.key === 's' || event.key === 'S') {
      event.preventDefault();
      setSelected(selectedIndex + 1);
      buttons[selectedIndex]?.focus();
    } else if (event.key === 'ArrowUp' || event.key === 'w' || event.key === 'W') {
      event.preventDefault();
      setSelected(selectedIndex - 1);
      buttons[selectedIndex]?.focus();
    }
  });

  return { showToast };
}
