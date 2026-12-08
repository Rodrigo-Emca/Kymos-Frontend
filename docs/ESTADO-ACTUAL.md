# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 07/12/2026  
> **Rama activa (espejo en ambos repos):** `006-feature-seleccion-y-creacion-de-personajes` *(etapa `#006` cerrada y lista para integrar a `develop` y `main`)*  
> **Repositorios:** `Kymos-Frontend` (`#006` completo y pusheado) · `Kymos-Backend` (rama espejo `#006` con `T-007` registrada y pusheada)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática (solo cuando el usuario lo indique).
> - **El Modo Desarrollador (`src/ui/dev-editor/`, `/#dev`, `/#dev-characters`, `/#dev-quiz`, botón `🛠 Desarrollador`) NO pasa a Producción** (`import.meta.env.DEV`, verificado `dist_dev_count = 0`).

---

## Resumen de cierre de la etapa `#006`

- **Catálogo de personajes Soft Pixel Art (`20 / 45` listos; `T-026` pausada para retomar más adelante):**
  - **9 / 9 especies puras de referencia** (`Vulpes`, `Felis`, `Procyon`, `Bubo`, `Hydrochoerus`, `Ursus`, `Meles`, `Castor`, `Cervus`) con spritesheet `576×576`, retrato `256×256`, `faceRig` calibrado y `playable: false` (ocultas en *Iniciar aventura*, editables y testeables en Modo Desarrollador).
  - **11 / 36 híbridos jugables** (`playable: true`): Grupo C `Procyon` completo (`6/6`) + `5/8` de Grupo A `Vulpes` (`Vulpes-Cervus`, `Vulpes-Felis`, `Vulpes-Procyon`, `Vulpes-Bubo`, `Vulpes-Hydrochoerus`).
  - Quedan **25 híbridos** pendientes para una futura tanda de arte (`3` de Grupo A `Vulpes`, `7` de Grupo B `Felis` y `15` de Grupo D).
- **Pantalla Principal 100 % Pixel Art 16-bit (`T-032` completada):**
  - Escena nativa `480×270` (`src/scenes/title/`) en atardecer rosa-dorado con dithering Bayer 2×2, montañas, pinos, robles, cabaña humeante, huerta, lago reflectante, muelle con farolito, puente y luciérnagas; menú centrado con chip del viajero guardado en *Continuar viaje* y sin parallax de mouse.
- **Test del Viajero, 5 Cartas Revelables y Transiciones (`T-029` completada):**
  - Al pulsar **✦ Iniciar aventura**, transición cálida de oscurecimiento (`src/ui/common/screen-transition.ts`) hacia el **Test del Viajero** (5 preguntas con transición entre preguntas, regreso a pregunta anterior y aviso de confirmación al volver al menú).
  - Resultados en **5 cartas boca abajo (`I`–`V`) con flip 3D** + ficha viva animada y 8 stats debajo; al voltear las 5 aparece el botón discreto **`Elegir otro personaje`** que abre el menú completo preservado de **Crea tu Viajero** (con scroll y dado `🎲 Azar`). Al elegir una de las 5 cartas pasa directo a **Nombre y Género**.
  - **100 % compatible hacia adelante:** al sumar los 25 híbridos restantes, el test los incorpora automáticamente sin tocar código.
- **Vida in-game y «Mi Perfil» (`T-019`–`T-025`, `T-027`, `T-028`, `T-031` completadas):**
  - Spritesheet direccional sincronizado con cámara `Q`/`E`, salto cosmético (`Space`) + polvo, animaciones de inactividad expresivas (`sleep`/`whistle`/`play` con gestos faciales automáticos), etiqueta opcional de nombre sobre el personaje, menú contextual del personaje + panel lateral **Mi Perfil** (Paper-Doll, Bolsa paralela, stats `0–10 (+5)`, Actividades/Bonus) y zoom `125%–250%` elástico desde `100%`.
- **Herramientas Exclusivas de Desarrollo (Solo DEV · `import.meta.env.DEV`):**
  - **Editor de Mapas (`#dev`)**, **Editor de Personajes, Stats, Filtros y Matriz 9×9 (`#dev-characters`)** con botón `▶ Probar en el mapa`, y nuevo **Editor, Analizador de Resultados (`1.024` caminos) y Simulador del Test del Viajero (`#dev-quiz`, `quiz-data.json`)**.
- **Calidad verificada:** **`13` archivos / `100` tests en verde** (`npm test`) y **`npm run build`** limpio (`dist/dev-* = 0`, `dist/concepts = False`).

---

## Próximos frentes sugeridos (post-`#006`)

1. **Publicación inicial en Vercel:** tras integrar `#006` → `develop` → `main`, `Kymos-Frontend` compila y publica limpio en Producción (`npm run build` → `dist/`).
2. **Backend + Supabase (`Kymos-Backend` `T-002`..`T-007` y `Kymos-Frontend` `T-002`, `T-007`):** login Google/Email, unicidad global de nombres y guardado en nube.
3. **Granja / Libro de Tareas (`T-005`, `T-006`)** o **Editor de Mapas avanzado (`T-015`, `T-017`)**.
4. **Retomar `T-026` (25 híbridos restantes):** cuando se reactive la producción de sprites, el catálogo, la Matriz 9×9 y el Test del Viajero ya están listos para recibirlos al instante.

---

## Referencias rápidas
- Cierre del hito `#006`: [07 - Sistema de personajes, Mi Perfil, Pantalla Pixel Art 16-bit y Test del Viajero.md](./07%20-%20Sistema%20de%20personajes%2C%20Mi%20Perfil%2C%20Pantalla%20Pixel%20Art%2016-bit%20y%20Test%20del%20Viajero.md)
- Biblia de personajes: [biblia-de-personajes.md](./biblia-de-personajes.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Mejoras futuras (incluye `#18` estética de libro antiguo): [mejoras-e-issues.md](./mejoras-e-issues.md)
