# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 06/12/2026  
> **Rama activa (espejo en ambos repos):** `006-feature-seleccion-y-creacion-de-personajes` *(nacida desde `develop` tras integrar `#005`)*  
> **Repositorios:** `Kymos-Frontend` (Hito `#005` integrado en `develop`; rama `#006` abierta con `biblia-de-personajes.md` y plan de creación/selección de personajes `T-019`–`T-022`) · `Kymos-Backend` (rama espejo `006-feature-seleccion-y-creacion-de-personajes` lista; `T-007` registrada para unicidad global de nombres)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática (solo cuando el usuario lo indique).
> - **El Editor de Mapas de Desarrollador (`src/ui/dev-editor/`, `/#dev`, botón `🛠 Desarrollador`) NO pasa a Producción** (aislado con `import.meta.env.DEV` en `T-014`).

---

## ¿Dónde nos quedamos?

Completamos los **Pasos 1, 2 y 3 de la rama `#006` (`006-feature-seleccion-y-creacion-de-personajes`)** en `Kymos-Frontend`:

- **Biblia de Personajes y limpieza de `public/`:**
  - Creada [`docs/biblia-de-personajes.md`](./biblia-de-personajes.md) con todas las reglas inamovibles (anatomía 100 % bípeda, catálogo cerrado Soft Pixel Art, túnica inicial común de lino con cinturón de cuerda, nomenclatura latina con orden flexible/eufónico para las 9 especies base y 36 híbridos, 8 stats definitivos y plan `#006`).
  - Movido `public/concepts/` (~12.8 MB de borradores de `escenarios/` y `personajes/`) a `Kymos/referencias/concepts/` fuera de Git y fuera de `dist/`.
- **Set piloto de 3 personajes jugables Soft Pixel Art + Billboard HD-2D direccional (`T-020` completada):**
  - Generados, limpiados y normalizados en escala (`576×576` spritesheet `3×3` + `256×256` portrait) los 3 personajes piloto con la misma túnica inicial de lino y eje vertical sin contoneo: **`Vulpes-Cervus`**, **`Procyon-Bubo`** y **`Procyon-Hydrochoerus`** en `public/assets/characters/`.
  - Implementado `src/core/world/player-sprite-direction.ts` y actualizado `src/scenes/world/player-mesh.ts` + `world-viewport.ts`.
- **Núcleo de Datos, Stats y Nombres (`T-019` completada):**
  - Implementado `src/core/characters/` (`catalog.ts` con presupuesto fijo de 25 pts en 8 stats, `name-registry.ts` con unicidad case-insensitive API-ready para `Kymos-Backend` `T-007`, `name-generator.ts` y `profile-storage.ts`) + 9 tests unitarios en `tests/characters-core.test.ts`.
- **Pantalla de Creación / Selección de Personaje (`T-021` completada y validada en navegador):**
  - Implementada `src/ui/character-creator/` (`character-creator.view.ts`, `sprite-preview.ts`) + `src/styles/character-creator.css` conectada en `src/main.ts` al pulsar **✦ Iniciar aventura** (y acceso rápido desde **Continuar viaje** con perfil guardado).
- **Integración del Personaje Elegido en Mundo HD-2D (`T-022` completada y validada en navegador):**
  - Conectado `PlayerCharacterProfile` de punta a punta (`CharacterCreatorView` → `main.ts` → `WorldView` → `WorldViewport` → `PlayerCharacterMesh`) cargando el spritesheet direccional real de la especie elegida, mostrando la insignia compacta del viajero en el HUD y su ficha completa con los 8 stats en el menú de pausa (`Esc` / `☰`).
- **Herramienta Dev de Personajes, Stats y Matriz 9×9 (`T-023` completada y validada en navegador):**
  - Agregado acceso **🐾 Personajes y Stats** en **🛠 Desarrollador** (solo `import.meta.env.DEV`, 100 % excluido de Producción), con guardado directo en disco sobre `src/core/characters/catalog-data.json` (`/__dev/characters`), editor de los 8 stats (presupuesto fijo de 25 pts) y **Matriz 9×9 de especies** minimizada por defecto que se auto-minimiza al seleccionar un personaje.
- **Vida del personaje en el mapa (`T-025`, `T-024`, `T-028` y `T-027` completadas):**
  - Botón `▶ Probar en el mapa` directo desde el Editor Dev de Personajes (`T-027`).
  - Salto corto cosmético con `Space` + pool de partículas cálidas de polvo al despegar, aterrizar y correr con `Shift` (`T-025`).
  - Animaciones de inactividad a los 15–20 s (`sleep` con `Zzz` + ojos cerrados `◡ ◡`, `whistle` con `♪♫` + `◠ ◠` y boquita `o`, `play` con `✦✿` + ojos `> <`) previsualizables también desde el Editor Dev de Personajes (`T-024`).
  - Etiqueta opcional de nombre sobre el personaje (`T-028`), semitransparente en reposo y legible al pasar el mouse, con toggle en Pausa.
- **Menú contextual del Personaje, Panel «Mi Perfil» y Zoom `125%–250%` (`T-031` completada y validada):**
  - Clic sobre el personaje propio abre menú estilo *Los Sims* (**✦ Mi Perfil**, **🎒 Abrir Bolsa**, **📊 Actividades y Bonus** y gestos rápidos).
  - Panel lateral derecho **Mi Perfil** con **Paper-Doll** estilo *Diablo / Albion*, desplegable paralelo de **Bolsa** con ítems piloto, barras simplificadas `0–10` + hasta `+5` extra de equipo (descripciones en hover) y solapa de **Actividades y Bonus** en vivo.
  - Cámara del valle calibrada en **`125%–250%`** con **alejamiento elástico temporal hasta `100%`** usando la rueda del mouse (vuelve suavemente a `125%` al soltar).
- **Calidad verificada:** **`12` archivos / `75` tests en verde** (`npm test`) y **`npm run build`** limpio (`dist/concepts = 0`, `dist/dev-* = 0`).

---

## Qué pasos siguen antes de cerrar la etapa `#006` (orden recomendado)

1. **`T-026` — Producción paso a paso de los 42 personajes restantes de la Matriz 9×9 (3 / 45 listos):** lotes controlados de las 9 especies puras + 33 híbridos restantes con túnica inicial común, spritesheet `3×3`, retrato `256×256`, `faceRig` y stats de 25 pts.
2. **`T-029` (Al final de `#006` · a definir) — Rediseño de "Crea tu Viajero" para 45 personajes:** evitar filtros por texto/select; evaluar dado aleatorio y/o un pequeño **Quiz inicial de personalidad** que proponga 4–5 especies según el resultado.
3. *(Registrado para Pre-Producción · `T-030`)* **Sistema de Notas de Parche in-game** para notificar nuevas funciones y ajustes excepcionales de balanceo/stats a los jugadores al lanzar una nueva versión.

---

## Referencias rápidas
- Biblia de personajes: [biblia-de-personajes.md](./biblia-de-personajes.md)
- Último desarrollo documentado: [06 - Biblia de personajes y piloto Billboard HD-2D (Vulpes-Cervus).md](./06%20-%20Biblia%20de%20personajes%20y%20piloto%20Billboard%20HD-2D%20(Vulpes-Cervus).md)
- Hito anterior: [05 - Vertical Slice jugable, mundo HD-2D, personaje y navegación.md](./05%20-%20Vertical%20Slice%20jugable%2C%20mundo%20HD-2D%2C%20personaje%20y%20navegaci%C3%B3n.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md)
