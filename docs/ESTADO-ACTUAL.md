# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 11/12/2026  
> **Rama activa (espejo en ambos repos):** `011-mejora-mapa-integrado-en-libro` *(nacida desde `#010`, validada en navegador, commiteada y subida a `origin`)*  
> **Repositorios:** `Kymos-Frontend` (rama `#011` subida a `origin`) · `Kymos-Backend` (rama espejo `#011` subida a `origin`, migración + `custom_markers` aplicados en `DB_SCHEMA=dev`)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática (solo cuando el usuario lo indique).
> - **El Modo Desarrollador (`src/ui/dev-editor/`, `/#dev`, `/#dev-characters`, `/#dev-quiz`, `/#dev-world`, botón `🛠 Desarrollador`) NO pasa a Producción** (`import.meta.env.DEV`, verificado sin chunks dev en `dist/`).
> - Copias de seguridad PNG originales permanecen fuera de Git en `referencias/mundo/png-backup/`.

---

## Checkpoint actual de la etapa `#008` (Fases A–F completadas · Etapa abierta)

### 1. Mapa Mundi Maestro (Escala 6 WebP) + Plano Watabou Inicial
- **13 capas WebP Escala 6 (`7668×5460`)** en `public/world/layers/` (`16,64 MB` totales frente a `117,41 MB` en PNG, calidad `0.90`): `biomas`, `relieve`, `estados-fronteras`, `fronteras`, `estados`, `base`, `rutas`, `altura`, `culturas`, `religiones`, `temperatura`, `precipitacion`, `mercados`.
- **Dimensiones reales calibradas (`4 km/px` sobre `1278×910`):**
  - Ancho: **`5.112 km`** · Alto: **`3.640 km`** · Superficie total: **`18.607.680 km²`** · Tierra firme: **`3.917.984 km²` (`21,1%`)**.
  - **`6` continentes**, **`35` regiones**, **`615` asentamientos** (con superficie urbana determinista en `km²`/`ha`) y **`641` rutas** (`24` principales, `410` secundarias, `207` marítimas · `101.465 km` totales).
- **Plano de referencia del Pueblo Inicial (Watabou `Cowgarden`):** `pueblo-inicial.webp` + `pueblo-inicial.json` con zonas anotadas (incluyendo *Granja del Jugador* vinculada a `parcela-inicial-del-valle`). Anotado como mejora `#19` en `mejoras-e-issues.md` crear un generador propio más detallado a futuro.

### 2. Base de Datos Supabase PostgreSQL y API Modular (`Kymos-Backend`)
- Pool `pg` con soporte estricto de `DB_SCHEMA` en `src/db/pool.js` (`T-002` completada).
- Migración idempotente `sql/001_world_atlas.sql` con **RLS habilitado** (`world_config`, `world_continents`, `world_regions`, `world_settlement_plans`, `world_settlements`, `world_routes`, `player_world_discovery`).
- Seeder idempotente `scripts/seed-world.js` ejecutado únicamente sobre **`DB_SCHEMA=dev`**: `{ continents: 6, regions: 35, settlements: 615, routes: 641, plans: 1 }`.
- API `src/modules/world/`: `GET /api/world?scope=dev|playable`, `PUT /api/world`, `GET /api/world/routes`, `GET /api/world/travel/quote` (motor Dijkstra tierra+mar), `PATCH /api/world/*`, `GET/PUT /api/world/discovery/:playerId`.

### 3. Editor del Mundo Dev (`#dev-world`) y Mapa del Jugador Inmersivo (`M`)
- **Editor del Mundo (`#dev-world`):** zoom máximo calibrado a **`115%`** (punto límite verificado sin pixelación en `7668×5460`), pestañas laterales corregidas sin solapamiento (`B-004`), ficha visible con dimensiones globales, conexión en vivo contra **Supabase (`dev`)** + respaldo local `world-atlas.json`, edición de **Historia / Lore**, **Recursos** y **Datos relevantes**, listado de rutas por pueblo y pestaña **Rutas** con simulador de viaje en `km`.
- **Mapa del Mundo en partida (`🗺` en HUD, tecla `M`, y menú de pausa — `T-034` / `T-009`):**
  - **Pantalla completa inmersiva (`100vw × 100vh`)** estilo *Genshin Impact*, cierre con `M`, `Esc` o botón `✕` en esquina superior derecha.
  - **Capa visual del jugador:** relieve topográfico colorido (**`mundo-altura.webp`**) bajo niebla oscura limpia (`mundo-base.webp`) + caminos vectoriales SVG recortados por la misma niebla.
  - **Barra lateral colapsable:** filtros anti-spoiler (*Ciudades y pueblos*, *Caminos revelados*, *Indicios `?` en la niebla* apagados por defecto) y **hasta 25 marcadores personales** (`≤ 25` chars, 6 categorías) sincronizados con `localStorage` y Supabase (`player_world_discovery.custom_markers`).
  - **Toggle solo-dev (`import.meta.env.DEV`):** alterna entre *Vista Jugador* y *Mapa completo (Dev)*, con botones para simular mención y descubrimiento.

### 4. Mejora `#009` — UX Global, Ajustes Dev y Menú General «Guía del Viajero» (`T-035`, `T-036`, `T-037`)
- **Botón global Fullscreen (`T-035`):** `global-fullscreen-button.ts` montado arriba a la derecha en **todas las pantallas** con atajo `F` y márgenes coordinados sin solapamientos.
- **Panel `⚙ Ajustes` en pantalla inicial (`T-036`):** modal con Audio, Cámara, HUD y Pantalla; el acceso `🛠 Desarrollador` vive ahora únicamente dentro de `Ajustes` en entorno local `import.meta.env.DEV` (`dist_dev_count = 0`).
- **Menú General In-Game («Guía del Viajero», `T-037`):** portada radial en cuero antiguo estilo *Hogwarts Legacy* en Pixel Art (`Esc` / `📖`) + barra superior con `Q`/`E` para recorrer 9 secciones (*Equipo* `P`, *Inventario* `I`, *Actividades*, *Colecciones*, *Desafíos*, *Mapa del Mundo* `M` embebido nativamente, *Misiones* `J`, *Correo* y *Ajustes*).

### 5. Mejora `#010` — Mapa Libre, Libro Antiguo con Índice Lateral y Diario de Misiones (`#24`, `#25`, `#26` Parte 1)
- **Mapa del Jugador libre (`#24`):** paneo libre con mouse sobre todo el atlas oscurecido bajo niebla manteniendo el rango de zoom original (`~75%–115%`) + botón **`⌖ Origen`** para volver al asentamiento inicial del jugador.
- **Libro antiguo «Guía del Viajero» (`#25`):** mayor altura/tamaño llenando el viewport (todas las secciones no-mapa —incluyendo `Equipo`, `Inventario`, `Actividades` y `Colecciones`— dentro del libro de 2 páginas sin huecos vacíos), encuadernación de cuero, pergamino degradado/envejecido, **lengüetas laterales izquierdas sobresalientes solo con iconos grandes** y **efecto 3D de paso de página** al pasar de sección (+ transición cálida de oscurecimiento/iluminación hacia Portada/Mapa).
- **Diario de Misiones en 2 páginas (`#26` Parte 1):** página izquierda con **6 Capítulos** (uno por cada continente del atlas) y sus misiones clicables; página derecha con `Capítulo X · Misión Y: <Título>`, viñeta ilustrada SVG por continente, relato, instrucciones paso a paso y recompensas. **Desafíos** permanece separado hasta confirmar su evolución a Árbol de Tecnologías.

### 6. Mejora `#011` — Atlas Integrado en las Páginas del Libro y Render 60 FPS (`#27`)
- **Mapa embebido en la plantilla fija del libro:** el Mapa del Mundo ahora vive dentro de las 2 páginas del libro abierto (con las mismas lengüetas izquierdas de iconos, cero scroll vertical y **efecto 3D de paso de página** al entrar/salir desde cualquier sección).
- **Renderizador `<canvas>` 60 FPS + zoom `75%–125%` (inicio `100%`) + loader:** arrastre y zoom fluidos mediante render por recorte visible con capa oscura pre-horneada y `requestAnimationFrame`, pliegue central translúcido e indicador de carga en dos fases.
- **Franja inferior de herramientas:** filtros (`Pueblos`, `Caminos`, `Indicios` — los tres tildados por defecto) a la izquierda y marcadores (`+ Marcador`, 6 categorías filtrables y popover `📋 X/25`) a la derecha.

### 7. Calidad verificada al checkpoint
- **`Kymos-Backend`:** `10/10` tests en memoria (`npm test`), `npm run check` en verde y migración `custom_markers` aplicada en Supabase `dev`.
- **`Kymos-Frontend`:** `15/15` archivos · **`113/113` tests en verde** (`npm test`) y `npm run build` limpio (`dist_dev_count = 0`).

---

## Para continuar tras `#011`
- Definir la parte 2 de `#26` (mover Hitos a Misiones y reemplazar `Desafíos` por el Árbol de Tecnologías / Habilidades).
- **Personajes pendientes (`T-026`):** queda explícitamente anotado que aún faltan completar **25 híbridos jugables** de la Matriz 9×9 (`20/45` completados: `9/9` especies puras ocultas + `11/36` híbridos jugables). Se retomará más adelante en una **rama dedicada**.
- **Pendiente para antes del futuro pasaje a `develop`/`main` (`v0.2.0`):** aplicar `sql/001_world_atlas.sql` y `seed-world.js` en `develop` / `public` cuando corresponda, y activar `gestionar-versiones` (SemVer + `CHANGELOG.md` + notas de versión).

---

## Referencias rápidas
- Hito Frontend `#011` (en curso): [11 - Atlas Integrado en el Libro Guía del Viajero.md](./11%20-%20Atlas%20Integrado%20en%20el%20Libro%20Gu%C3%ADa%20del%20Viajero.md)
- Hito Frontend `#010`: [10 - Mapa Libre del Jugador, Libro Antiguo con Índice Lateral y Diario de Misiones.md](./10%20-%20Mapa%20Libre%20del%20Jugador%2C%20Libro%20Antiguo%20con%20%C3%8Dndice%20Lateral%20y%20Diario%20de%20Misiones.md)
- Hito Frontend `#009`: [09 - UX Global Fullscreen, Ajustes Dev y Menú General Guía del Viajero.md](./09%20-%20UX%20Global%20Fullscreen%2C%20Ajustes%20Dev%20y%20Men%C3%BA%20General%20Gu%C3%ADa%20del%20Viajero.md)
- Hito Frontend `#008` (en curso): [08 - Editor del Mundo, Métricas Reales, Rutas de Viaje y Mapa del Jugador.md](./08%20-%20Editor%20del%20Mundo%2C%20M%C3%A9tricas%20Reales%2C%20Rutas%20de%20Viaje%20y%20Mapa%20del%20Jugador.md)
- Hito Backend `#008` (en curso): [../../Kymos-Backend/docs/04 - Atlas del Mundo en Supabase, Rutas en km y API de Viajes.md](../../Kymos-Backend/docs/04%20-%20Atlas%20del%20Mundo%20en%20Supabase%2C%20Rutas%20en%20km%20y%20API%20de%20Viajes.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Mejoras futuras (incluye `#19` generador propio de pueblos/ciudades): [mejoras-e-issues.md](./mejoras-e-issues.md)
