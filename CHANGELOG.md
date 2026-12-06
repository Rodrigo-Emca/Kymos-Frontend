# Changelog — Kymos Frontend

Todos los cambios relevantes de este repositorio se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

> **Sincronización con Backend:** este repositorio comparte prefijo `MAJOR.MINOR` con `Kymos-Backend` (skill `gestionar-versiones` y `gestionar-repositorios`).

## [Unreleased]

### Agregado
- **Vertical Slice jugable HD-2D, personaje, colisiones y navegación inteligente (`#005`, `docs/05 - Vertical Slice jugable, mundo HD-2D, personaje y navegación.md`):**
  - **Puente `MapLoader` (`T-013`, `src/core/world/map-loader.ts`):** el botón **✦ Iniciar aventura** carga de forma diferida los mapas publicados en `public/maps/index.json` (con selector de escenario en el menú de pausa y respaldo automático al valle inicial integrado).
  - **Escena jugable HD-2D (`T-003`, `src/scenes/world/`):** visor limpio Three.js sin herramientas ni grillas del editor, cámara de seguimiento con giro `Q`/`E` + **clic en la rueda del mouse**, paneo temporal con **clic derecho**, zoom de exploración **`75%`–`250%`** y preferencias persistentes de velocidad de rotación, movimiento y zoom (`src/core/services/camera-settings.ts`).
  - **Personaje jugable, colisiones y navegación (`T-004`, `src/core/world/` + `src/ui/world/`):** personaje viajero Soft Pixel Art / HD-2D, colisiones reales con deslizamiento y paso elevado sobre puentes/muelles, movimiento manual (`WASD`/Flechas/`Shift` + joystick táctil móvil), **clic izquierdo A\*** con alerta diagnóstica de obstáculos (`Obstáculo: Río/Cerca...`), **mantener clic izquierdo** para seguir continuamente al cursor y **menú contextual estilo Los Sims** al hacer clic en objetos interactivos (`Ir aquí`, `Talar`, `Pescar`, `Inspeccionar y reparar`, etc.).
  - **HUD minimalista:** esquina superior derecha con solo dos iconos con tooltip (**`⛶`** Pantalla completa y **`☰`** Menú) y desplegable **🎥 Cámara** dentro del menú de pausa; el Editor de Mapas sigue 100% excluido de Producción (`T-014`).
- **Biblioteca de Recursos Soft Pixel Art, Visor HD-2D 3D y Editor de Mapas (`#004`, `docs/04 - Biblioteca de recursos, visor HD-2D 3D y editor de mapas.md`):**
  - Motor puro de mapas `kymos-map-v1` (`src/core/map-editor/`) para terrenos `16..160` (`80×80` por defecto), triángulos diagonales (`nw`/`ne`/`sw`/`se`), rotaciones cada 45° (`0°..315°`), brochas, *flood fill*, Undo/Redo y mapa inicial de demostración.
  - Catálogo tipado de 31 recursos en 6 temáticas (`src/assets/library/` + `public/assets/library/`) y visor web en `public/concepts/library.html`.
  - Botón **Desarrollador** con carga diferida (`/#dev`), visor Three.js HD-2D híbrido (cámara fija `WASD` + `Q`/`E`, terrenos *seamless* continuos, desnivel de agua, sombras de atardecer, modelos 3D de estructuras/plantas/nenúfares y árboles 2D Soft Pixel Art).
  - Herramientas de edición de Fase 4 (`src/ui/dev-editor/`, validada en navegador): **`Seleccionar`/`Mover`** estilo garra mecánica individual y grupal (`Shift+Clic` acumulativo y `Ctrl+Shift+Clic` por conjunto conectado), **Tierra Arada** redefinida como objeto cultivable (`canHostCrops`) compatible con `farm-sprouts`, botón desplegable **`Pintar`** (`Pintar` `1×1`/`3×3`/`5×5` y triángulos, **`Rectángulo`** por arrastre con `Shift` cuadrado y **`Rellenar`**), Biblioteca minimizada por defecto y filtrada según herramienta, **`Borrar`** con restauración de terreno base y modal de confirmación para objetos ([confirm-modal.ts](src/ui/dev-editor/confirm-modal.ts)), **`Copiar`**, contorno real en hover (aristas 3D + shader de silueta en árboles 2D), modal **+ Nuevo Mapa**, `Esc` y `Ctrl+Z`/`Ctrl+Y`.
  - Corrección `B-003` (`viewport.syncMap`) para renderizar de inmediato todos los cambios consecutivos sin depender de Undo/Redo.
  - **Aislamiento automático de Producción (`T-014`):** el botón `🛠 Desarrollador`, la ruta `/#dev`, `dev-editor.css` y `DevEditorView` quedaron condicionados a `import.meta.env.DEV` (`src/main.ts`, `src/vite-env.d.ts`, `index.html`), excluyendo por completo el editor del bundle de Producción (`dist/` pasa a `23.35 kB` JS + `6.77 kB` CSS sin chunks del editor) y registrando la futura capa de caminabilidad/spawn (`#13`).
  - **Fase 5 (`T-012`) — Persistencia multimapa directa en `public/maps/` y selector previo:** plugin solo-dev de Vite (`scripts/vite-dev-maps-plugin.mjs`, `/__dev/maps`) que guarda, renombra, duplica y elimina archivos `.json` reales en `Kymos-Frontend/public/maps/` manteniendo `index.json`; pantalla previa [dev-launcher.ts](src/ui/dev-editor/dev-launcher.ts) al pulsar `🛠 Desarrollador`; gestor [maps-modal.ts](src/ui/dev-editor/maps-modal.ts), `💾 Guardar` (`Ctrl+S`), exportar e importar `.json` validados (`kymos-map-v1`).
- **Exploración visual, galería de conceptos y dirección de arte HD-2D (`public/concepts/`, `docs/direccion-de-arte-y-escenarios.md`):** 6 conceptos comparativos de la parcela inicial, galería interactiva con filtros/zoom, aprobación oficial de **Soft Pixel Art / HD-2D Isométrico en Three.js** (ángulo vertical fijo + giro horizontal `Q`/`E`), idea guardada de pantallas de carga 2.5D (`docs/mejoras-e-issues.md #10`) y plan modular del Editor de Mapas (`T-008` a `T-013`) (`docs/03 - Exploración visual, galería de conceptos y dirección de arte HD-2D.md`).
- **Arquitectura modular y sistema de seguimiento (`docs/`):** mapa de capas (`config/`, `core/`, `platform/`, `scenes/title/`, `ui/`, `styles/`), guía `docs/arquitectura-modular.md`, índice `docs/README.md` y tableros vivos `docs/tareas-pendientes.md` y `docs/bugs-y-errores.md` (`docs/02 - Arquitectura modular y sistema de seguimiento de Frontend.md`).
- **Pantalla inicial y menú de acceso de Kymos** (`index.html`, `src/styles/`, `src/ui/title-menu/`, `src/scenes/title/`, `src/config/theme.ts`): paleta inicial cálida *"Valle al Atardecer"*, paisaje animado en estilo *soft-pixel* (atardecer, cabaña en 3/4, huerta, arroyo, arco de piedra, humo y luciérnagas) y menú translúcido cálido navegable por mouse, toque y teclado (`docs/01 - Limpieza del prototipo base y pantalla inicial de Kymos.md`).

### Eliminado
- Código y tests del prototipo arcade 2D anterior (*Recolector 2D*), conservando únicamente utilidades reutilizables (`fullscreen.ts`, `audio-settings.ts`, `touch-joystick.ts`) y la infraestructura Web/Mobile/PC.

## [0.1.0] - 2026-12-03

### Agregado
- **Estructura base del cliente Kymos** en Vite + TypeScript + HTML5 `<canvas>` con pruebas unitarias en Vitest (`docs/00 - Inicio del proyecto Frontend y migración de base multiplataforma.md`).
- **Base jugable y módulos reutilizables** migrados desde el prototipo inicial (`src/`): bucle fijo a 60 FPS, menú principal, selección de personajes, audio procedural Web Audio API, enemigos, power-ups, récords locales, controles táctiles 360° y pantalla completa.
- **Soporte multiplataforma completo** documentado en `docs/guia-plataformas-web-mobile-pc.md`:
  - **Navegador Web:** desarrollo con Vite (`npm run dev`) y compilación estática con rutas relativas (`npm run build`).
  - **Mobile:** viewport táctil, bloqueo de scroll/zoom, aviso de orientación horizontal (`#rotate-overlay`), joystick lateral izquierdo y acceso por túnel (`vite.tunnel.config.mjs`).
  - **PC (Windows x64):** shell Electron (`electron/main.cjs`), empaquetado portable (`scripts/build-exe.mjs` → `PC-PORTABLE/Kymos v<version>/Kymos.exe`) e instalador NSIS en español (`scripts/build-installer.mjs` + `electron-builder.json` → `PC-INSTALADOR/Kymos Setup <version>.exe`).
- **Documentación incremental y control de mejoras** (`docs/` y `docs/mejoras-e-issues.md`).
