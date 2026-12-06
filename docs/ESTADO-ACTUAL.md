# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 06/12/2026  
> **Rama activa (espejo en ambos repos):** `006-feature-seleccion-y-creacion-de-personajes` *(nacida desde `develop` tras integrar `#005`)*  
> **Repositorios:** `Kymos-Frontend` (Hito `#005` integrado en `develop`; rama `#006` abierta con `biblia-de-personajes.md` y plan de creación/selección de personajes `T-019`–`T-022`) · `Kymos-Backend` (rama espejo `006-feature-seleccion-y-creacion-de-personajes` lista; `T-007` registrada para unicidad global de nombres)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática (solo cuando el usuario lo indique).
> - **El Editor de Mapas de Desarrollador (`src/ui/dev-editor/`, `/#dev`, botón `🛠 Desarrollador`) NO pasa a Producción** (aislado con `import.meta.env.DEV` en `T-014`).

---

## ¿Dónde nos quedamos?

Completamos y validamos en navegador el **Paso 1 de la rama `#006` (`006-feature-seleccion-y-creacion-de-personajes`)** en `Kymos-Frontend`:

- **Biblia de Personajes y limpieza de `public/`:**
  - Creada [`docs/biblia-de-personajes.md`](./biblia-de-personajes.md) con todas las reglas inamovibles (anatomía 100 % bípeda, catálogo cerrado Soft Pixel Art, túnica inicial común de lino con cinturón de cuerda, nomenclatura latina con orden flexible/eufónico para las 9 especies base y 36 híbridos, 8 stats definitivos y plan `#006`).
  - Movido `public/concepts/` (~12.8 MB de borradores de `escenarios/` y `personajes/`) a `Kymos/referencias/concepts/` fuera de Git y fuera de `dist/`.
- **Piloto jugable `Vulpes-Cervus` (Zorro + Ciervo) en Billboard HD-2D direccional (`T-020` · Paso 1 + base `T-022`):**
  - Generado y limpiado `public/assets/characters/vulpes-cervus/spritesheet.png` (`3×3` frente/costado/espalda con eje horizontal anclado a cabeza/torso para evitar desplazamientos por la cola) + `portrait.png`.
  - Implementado `src/core/world/player-sprite-direction.ts` (ángulo relativo con histéresis de `±6°` y ciclo de 4 fases) y actualizado `src/scenes/world/player-mesh.ts` + `world-viewport.ts` (torso erguido en frente/espalda, inclinación sutil en perfil lateral, actualización en tiempo real al rotar cámara `Q`/`E`).
- **Calidad verificada:** **`11` archivos / `57` tests en verde** (`npm test`), **`npm run build`** limpio sin `dist/concepts/` y validación visual aprobada por el usuario en navegador.

---

## Qué pasos siguen (Plan `#006`)

1. **Paso 2 (`T-020`):** Generar el set piloto de **1 a 2 personajes adicionales** bien contrastados con la misma túnica básica de lino y spritesheet `3×3` Soft Pixel Art.
2. **Paso 3 (`T-019`):** Crear `src/core/characters/` (catálogo tipado con nombres en latín y 8 stats base, generador de nombres aleatorios y servicio `CharacterNameRegistry` API-ready para la futura BBDD `Kymos-Backend` `T-007`).
3. **Paso 4 (`T-021`):** Construir la pantalla de **Creación / Selección de Personaje** al pulsar **✦ Iniciar aventura** (nombre único + aleatorio, género, selector de especie y barras de los 8 stats).
4. **Paso 5 (`T-022`):** Conectar el personaje creado con `WorldView` y cerrar la rama `#006`.

---

## Referencias rápidas
- Biblia de personajes: [biblia-de-personajes.md](./biblia-de-personajes.md)
- Último desarrollo documentado: [06 - Biblia de personajes y piloto Billboard HD-2D (Vulpes-Cervus).md](./06%20-%20Biblia%20de%20personajes%20y%20piloto%20Billboard%20HD-2D%20(Vulpes-Cervus).md)
- Hito anterior: [05 - Vertical Slice jugable, mundo HD-2D, personaje y navegación.md](./05%20-%20Vertical%20Slice%20jugable%2C%20mundo%20HD-2D%2C%20personaje%20y%20navegaci%C3%B3n.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md)
