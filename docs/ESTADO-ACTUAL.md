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
- **Calidad verificada:** **`12` archivos / `68` tests en verde** (`npm test`) y **`npm run build`** limpio (`dist/concepts = 0`, `dist/dev-editor = 0`).

---

## Qué pasos siguen (Plan `#006`)

1. **Paso Extra (Solo DEV · `T-023` · En curso):** Agregar en el **Modo Desarrollador (`🛠 Desarrollador`)** una herramienta web exclusiva de desarrollo (`import.meta.env.DEV`) para ver cada personaje, previsualizar sus sprites y **editar sus 8 stats base** y datos de balanceo con guardado directo en disco en desarrollo.

---

## Referencias rápidas
- Biblia de personajes: [biblia-de-personajes.md](./biblia-de-personajes.md)
- Último desarrollo documentado: [06 - Biblia de personajes y piloto Billboard HD-2D (Vulpes-Cervus).md](./06%20-%20Biblia%20de%20personajes%20y%20piloto%20Billboard%20HD-2D%20(Vulpes-Cervus).md)
- Hito anterior: [05 - Vertical Slice jugable, mundo HD-2D, personaje y navegación.md](./05%20-%20Vertical%20Slice%20jugable%2C%20mundo%20HD-2D%2C%20personaje%20y%20navegaci%C3%B3n.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md)
