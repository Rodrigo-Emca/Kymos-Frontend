# Tareas Pendientes — Kymos Frontend

Tablero vivo de tareas planificadas, en curso y completadas de **Kymos-Frontend**. Cada tarea lleva ID correlativo (`T-001`, `T-002`...), prioridad, rama asociada (`#NNN`) y criterio claro de cierre.

## Resumen rápido

| ID | Tarea | Prioridad | Rama | Estado |
| :-: | :--- | :---: | :---: | :--- |
| T-001 | Definir arquitectura modular por capas y sistema de seguimiento en `docs/` | Alta | `#002` | Completada (03/12/2026) |
| T-002 | Integrar pantalla de acceso (Login Google / Email) conectada a Supabase Auth | Alta | Pendiente | Pendiente |
| T-003 | Configurar Three.js HD-2D Isométrico (escena base, luz cálida y cámara fija con giro `Q`/`E`) | Alta | `#004` | Pendiente |
| T-004 | Implementar movimiento del personaje (teclado PC + joystick táctil móvil) | Alta | Pendiente | Pendiente |
| T-005 | Crear primer módulo de granja (parcelas interactivas en `src/core/farm/`) | Media | Pendiente | Pendiente |
| T-006 | Construir UI del Libro de Tareas y primer diálogo con NPC literario | Media | Pendiente | Pendiente |
| T-007 | Conectar guardado local (PC/caché) + sincronización con `Kymos-Backend` | Alta | Pendiente | Pendiente |
| T-008 | Fase 1 Editor · Modelo de datos de mapas por tiles (`80×80`), operaciones puras, Undo/Redo y JSON | Alta | `#004` | Completada (03/12/2026) |
| T-009 | Fase 2 Editor · Biblioteca de Recursos Soft Pixel Art organizada por temáticas | Alta | `#004` | Completada (03/12/2026) |
| T-010 | Fase 3 Editor · Botón "Desarrollador" y visor HD-2D Three.js con WASD, zoom y giro `Q`/`E` | Alta | `#004` | Completada (03/12/2026) |
| T-011 | Fase 4 Editor · Herramientas de pintado, selección múltiple/mover, contorno y Biblioteca | Alta | `#004` | Completada (05/12/2026) |
| T-012 | Fase 5 Editor · Guardado multimapa en `public/maps/`, selector previo y exportar/importar `.json` | Alta | `#004` | Completada (05/12/2026) |
| T-013 | Fase 6 Editor · Puente `MapLoader` para abrir mapas creados en el Editor desde la aventura | Media | Pendiente | Pendiente |
| T-014 | Excluir el Modo Desarrollador / Editor de Mapas de compilaciones de Producción (`import.meta.env.DEV`) | Alta | `#004` | Completada (05/12/2026) |

---

### T-001 - Definir arquitectura modular por capas y sistema de seguimiento en `docs/`
- **Prioridad:** Alta
- **Rama:** `002-refactor-arquitectura-modular-y-documentacion`
- **Estado:** Completada el 03/12/2026
- **Descripción:** Refactorizar `src/` en capas pequeñas (`config/`, `core/`, `platform/`, `scenes/title/`, `ui/`, `styles/`) y establecer tableros de tareas, bugs y mejoras.
- **Criterio de cierre:** Ningún archivo monolítico en `src/`, documentación en `docs/arquitectura-modular.md` y suite `npm test` + `npm run build` en verde.

---

### T-002 - Integrar pantalla de acceso (Login Google / Email) conectada a Supabase Auth
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Conectar el botón **Cuenta · Google / Email** del menú inicial con Supabase Auth (usando únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`) y mostrar sesión activa.
- **Criterio de cierre:** Inicio y cierre de sesión funcionales con Email y Google en navegador/móvil, con pruebas unitarias del servicio de sesión.

---

### T-003 - Configurar Three.js y montar la escena 3D base del *Vertical Slice*
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Instalar `three` + `@types/three` y crear `src/scenes/world/` dividido en módulos pequeños (escena, iluminación cálida de la paleta Kymos, cámara y terreno inicial).
- **Criterio de cierre:** Transición desde **Iniciar aventura** hacia el mini-valle 3D a 60 FPS en navegador y móvil.

---

### T-004 - Implementar movimiento del personaje 3D (teclado PC + joystick táctil móvil)
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Reutilizar `src/platform/touch-joystick.ts` y sumar controlador de teclado WASD/Flechas desacoplado para mover el personaje con colisiones básicas en el valle.
- **Criterio de cierre:** Movimiento fluido en 360° en PC y móvil con pruebas unitarias de física/límites en `src/core/`.

---

### T-005 - Crear primer módulo de granja (parcelas interactivas en `src/core/farm/`)
- **Prioridad:** Media
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Implementar estados de cultivo (vacío, sembrado, regado, listo para cosechar) en lógica pura y reflejarlos visualmente en la escena 3D.
- **Criterio de cierre:** Tests unitarios completos del ciclo de cultivo + interacción funcional en escena.

---

### T-006 - Construir UI del Libro de Tareas y primer diálogo con NPC literario
- **Prioridad:** Media
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Crear `src/core/quests/` y los paneles HTML/CSS `src/ui/quest-book/` y `src/ui/dialog/` con la primera misión narrativa jugable.
- **Criterio de cierre:** Aceptar, avanzar y completar una misión desde el NPC viendo el progreso reflejado en el Libro de Tareas.

---

### T-007 - Conectar guardado local (PC/caché) + sincronización con `Kymos-Backend`
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Implementar `SaveManager` con `saveVersion` y `updatedAt` para guardar en nube (navegador) y local + sync (Electron) con detección de conflictos.
- **Criterio de cierre:** Pruebas unitarias de resolución de conflictos y persistencia real probada contra `Kymos-Backend` (`DB_SCHEMA=dev`).

---

### T-008 - Fase 1 Editor · Modelo de datos de mapas por tiles y lógica pura
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 03/12/2026
- **Descripción:** Crear `src/core/map-editor/` (sin DOM) con formato `kymos-map-v1`, creación de mapas `N×M` (ej. `80×80`) con terreno base, pintado de tiles, relleno por área, colocación/borrado de objetos con footprint, pila de deshacer/rehacer y serialización/validación JSON.
- **Criterio de cierre:** Suite de tests unitarios en Vitest en verde + `npm run build` sin errores.

---

### T-009 - Fase 2 Editor · Biblioteca de Recursos Soft Pixel Art organizada por temáticas
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 03/12/2026
- **Descripción:** Construir el catálogo modular (`src/assets/library/`) y los recursos visuales iniciales en estilo `01 · Soft Pixel Art / HD-2D` agrupados por temáticas (Terrenos, Árboles, Plantas y Arbustos, Piedras y Madera, Agua y Muelles, Estructuras y Granja).
- **Criterio de cierre:** Todos los recursos catalogados, renderizables y listos para previsualización en el panel lateral y uso sobre mapas.

---

### T-010 - Fase 3 Editor · Botón "Desarrollador" y visor HD-2D Three.js
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 03/12/2026
- **Descripción:** Añadir acceso **"Desarrollador"** en la web y montar el visor HD-2D Isométrico en Three.js con ángulo vertical fijo, desplazamiento WASD relativo a cámara, rotación horizontal `Q`/`E`, zoom y grilla activable.
- **Criterio de cierre:** Navegación fluida a 60 FPS en un mapa `80×80` y retorno limpio al menú de Kymos.

---

### T-011 - Fase 4 Editor · Herramientas de pintado, selección múltiple/mover, contorno y Biblioteca
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 05/12/2026 (validada en navegador + 32/32 tests + build limpio)
- **Descripción:** Integrar asistente "Nuevo Mapa", navegador colapsable de la Biblioteca (minimizada por defecto y filtrada según herramienta), botón desplegable de **Pintar** (`Pintar`, `Rectángulo` con `Shift` cuadrado y `Rellenar`), **Seleccionar/Mover** estilo garra mecánica individual y grupal (`Shift+Clic` / `Ctrl+Shift+Clic`), Tierra Arada como objeto cultivable, **Borrar** con confirmación en objetos y restauración de terreno base, contorno real en hover, `Copiar`, `Esc` y `Ctrl+Z` / `Ctrl+Y`.
- **Criterio de cierre:** Editor validado en navegador sin solapamientos de HUD ni bugs de refresco; suite `npm test` (32/32) y `npm run build` en verde.

---

### T-012 - Fase 5 Editor · Guardado multimapa en `public/maps/`, selector previo y exportar/importar `.json`
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 05/12/2026 (validada en navegador tras reinicio completo de servidores + 37/37 tests)
- **Descripción:** Implementar persistencia multimapa directa en disco (`Kymos-Frontend/public/maps/*.json` + `index.json` vía plugin solo-dev de Vite `/__dev/maps`, con respaldo en `localStorage`), pantalla previa de selección de mapa al pulsar `🛠 Desarrollador` (`dev-launcher.ts`), gestor `📂 Mapas` (`maps-modal.ts`), botón `💾 Guardar` (`Ctrl+S`), renombrado, duplicación, eliminación confirmada y exportación/importación validada `.json` (`kymos-map-v1`).
- **Criterio de cierre:** Guardar un mapa en `public/maps/`, detener y volver a levantar los servidores con `npm run dev` confirmando que reaparece intacto; `npm test` (37/37) y `npm run build` (17 módulos sin código del editor) en verde.

---

### T-013 - Fase 6 Editor · Puente `MapLoader` hacia el juego principal
- **Prioridad:** Media
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Reutilizar el cargador de mapas y la biblioteca de recursos dentro de `src/scenes/world/` para abrir los escenarios diseñados en el Editor al iniciar la aventura.
- **Criterio de cierre:** Cargar `public/maps/parcela-inicial.json` desde "Iniciar aventura" con la misma cámara HD-2D.

---

### T-014 - Excluir el Modo Desarrollador / Editor de Mapas de compilaciones de Producción
- **Prioridad:** Alta
- **Rama:** `004-feature-biblioteca-recursos-y-editor-mapas`
- **Estado:** Completada el 05/12/2026
- **Descripción:** El Editor de Mapas (`src/ui/dev-editor/`, ruta `/#dev` y botón `🛠 Desarrollador`) es una herramienta interna exclusiva del desarrollador y **no debe pasar a Producción**. Se condicionó su montaje, hoja de estilos (`dev-editor.css`), ruta `/#dev` y botón `#btn-dev-mode` mediante `import.meta.env.DEV` en `src/main.ts` + clase `hidden` inicial en `index.html`. En Producción se eliminan `#btn-dev-mode` y `#dev-editor-root` del DOM y Vite descarta por completo el editor del bundle.
- **Criterio de cierre:** Verificado con `npm run build`: `dist/` compila solo 17 módulos (`23.35 kB` JS + `6.77 kB` CSS) sin ningún chunk `dev-editor.view` ni `dev-editor.css`, y `npm test` mantiene 32/32 pruebas en verde.
