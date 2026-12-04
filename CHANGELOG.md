# Changelog — Kymos Frontend

Todos los cambios relevantes de este repositorio se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

> **Sincronización con Backend:** este repositorio comparte prefijo `MAJOR.MINOR` con `Kymos-Backend` (skill `gestionar-versiones` y `gestionar-repositorios`).

## [Unreleased]

### Agregado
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
