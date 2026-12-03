# Changelog — Kymos Frontend

Todos los cambios relevantes de este repositorio se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico (SemVer)](https://semver.org/lang/es/).

> **Sincronización con Backend:** este repositorio comparte prefijo `MAJOR.MINOR` con `Kymos-Backend` (skill `gestionar-versiones` y `gestionar-repositorios`).

## [Unreleased]

### Agregado
- **Pantalla inicial y menú de acceso de Kymos** (`index.html`, `src/style.css`, `src/main.ts`, `src/title-scene.ts`, `src/theme.ts`): paleta inicial cálida *"Valle al Atardecer"*, paisaje animado en estilo *soft-pixel* (atardecer, cabaña en 3/4, huerta, arroyo, arco de piedra, humo y luciérnagas) y menú translúcido cálido navegable por mouse, toque y teclado (`docs/01 - Limpieza del prototipo base y pantalla inicial de Kymos.md`).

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
