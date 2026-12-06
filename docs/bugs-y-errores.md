# Registro de Bugs y Errores — Kymos Frontend

Historial vivo de errores detectados en **Kymos-Frontend**, su causa raíz, solución aplicada y validación de regresión. Numeración correlativa `B-001`, `B-002`...

## Resumen rápido

| ID | Bug / Error | Severidad | Estado | Rama de corrección |
| :-: | :--- | :---: | :--- | :---: |
| B-001 | `tests/audio-settings.test.ts` falló tras eliminar `src/records.ts` y renombrar la clave de storage | Media | Resuelto (03/12/2026) | `#001` |
| B-002 | Terrenos *seamless* renderizados en negro en WebGL2 tras cambiar tamaño de `CanvasTexture` | Alta | Resuelto (03/12/2026) | `#004` |
| B-003 | Cambios consecutivos en el Editor de Mapas no se veían en escena hasta usar Deshacer/Rehacer | Alta | Resuelto (05/12/2026) | `#004` |

---

### B-001 - `tests/audio-settings.test.ts` falló tras eliminar `src/records.ts` y renombrar la clave de storage

- **Severidad:** Media
- **Estado:** Resuelto el 03/12/2026 en `#001` (`001-inicio-de-proyecto`)
- **Módulo afectado:** `src/core/services/audio-settings.ts`, `tests/audio-settings.test.ts`

#### 1. Síntoma y pasos para reproducir
Al ejecutar `npm test` y `npm run build` tras limpiar el prototipo anterior, TypeScript reportó `TS2307: Cannot find module '../src/records'` y el test de carga de JSON corrupto esperaba la clave antigua `videojuego_2d_audio_settings`.

#### 2. Causa raíz
`audio-settings.ts` y su test tenían acoplamiento al módulo eliminado `records.ts` (por el tipo `StorageLike`) y a la clave de almacenamiento del prototipo previo.

#### 3. Solución y verificación de regresión
Se centralizó `StorageLike` en `src/core/types.ts`, se actualizó la clave a `kymos_audio_settings` en el servicio y en el test, y se validó con `npm test` (12/12 aprobados) y `npm run build`.

---

### B-002 - Terrenos *seamless* renderizados en negro en WebGL2 tras cambiar tamaño de `CanvasTexture`

- **Severidad:** Alta
- **Estado:** Resuelto el 03/12/2026 en `#004` (`004-feature-biblioteca-recursos-y-editor-mapas`, commit `2f44113`)
- **Módulo afectado:** `src/scenes/editor/texture-cache.ts`, `src/scenes/editor/terrain-mesh.ts`

#### 1. Síntoma y pasos para reproducir
Al introducir la síntesis *seamless* de texturas de terreno en `EditorTextureCache.getSeamlessTerrainTexture()`, toda la superficie del mapa aparecía completamente negra en el navegador al abrir `/#dev`.

#### 2. Causa raíz
Se creaba un `<canvas>` placeholder de `4×4` transparente (`rgba(0,0,0,0)`) y al terminar `img.onload` se reemplazaba `texture.image` por un nuevo canvas de `256×256`. En WebGL2 (Three.js moderno), una textura con mipmaps ya inicializada con `texStorage2D` a `4×4` es inmutable en dimensiones y falla al intentar actualizarla con otra resolución.

#### 3. Solución y verificación de regresión
Se inicializa cada `<canvas>` directamente en **`256×256`** pre-rellenado con el `colorHint` cálido del terreno, y `paintSeamlessIntoCanvas()` dibuja sobre ese mismo canvas antes de marcar `texture.needsUpdate = true` (`texSubImage2D`). Validado en navegador, `npm test` (28/28) y `npm run build`.

---

### B-003 - Cambios consecutivos en el Editor de Mapas no se veían en escena hasta usar Deshacer/Rehacer

- **Severidad:** Alta
- **Estado:** Resuelto el 05/12/2026 en `#004` (`004-feature-biblioteca-recursos-y-editor-mapas`)
- **Módulo afectado:** `src/scenes/editor/editor-viewport.ts`, `src/ui/dev-editor/dev-editor.view.ts`, `src/ui/dev-editor/editor-state.ts`

#### 1. Síntoma y pasos para reproducir
Al colocar varios árboles o pintar terreno en trazos consecutivos dentro del Editor (`/ #dev`), el primer intento se dibujaba correctamente, pero los intentos siguientes no aparecían en el mapa 3D aunque los botones Deshacer/Rehacer se habilitaban. Al pulsar Deshacer y luego Rehacer, todos los cambios aparecían de golpe.

#### 2. Causa raíz
Al finalizar el primer trazo, `MapEditorState.commitStroke()` hacía `this.workingMap = this.history.current()`, generando un nuevo clon de `MapDocument`. Sin embargo, `MapEditorViewport` conservaba la referencia al mapa anterior (`this.map`) y `refreshTerrain()` / `refreshObjects()` reconstruían las mallas leyendo esa referencia desactualizada hasta que `Undo`/`Redo` invocaba `viewport.setMap()`.

#### 3. Solución y verificación de regresión
Se añadió `MapEditorViewport.syncMap(map)` y parámetros `map` opcionales en `refreshTerrain(map)` y `refreshObjects(map)`, pasando siempre `this.state.getMap()` desde `DevEditorView` tanto durante el trazo como al hacer `commitStroke()`. Validado en navegador y cubierto con prueba de regresión en `tests/editor-state.test.ts` (`npm test`: 32/32 aprobados).
