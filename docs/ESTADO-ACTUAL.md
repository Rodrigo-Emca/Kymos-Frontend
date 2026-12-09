# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 08/12/2026  
> **Rama activa (espejo en ambos repos):** `008-feature-editor-y-mapa-del-mundo` *(etapa `#008` **en curso / abierta** — continuaremos mañana con ajustes y ampliaciones)*  
> **Repositorios:** `Kymos-Frontend` (rama `#008`, checkpoint Fases A–F commiteado) · `Kymos-Backend` (rama espejo `#008`, Fases B–C commiteadas y seed aplicado en `DB_SCHEMA=dev`)  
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
- **Plano de referencia del Pueblo Inicial (Watabou `Cowgarden`):** `pueblo-inicial.webp` + `pueblo-inicial.json` con zonas anotadas (incluyendo *Granja del Jugador* vinculada a `parcela-inicial-del-valle-copia`). Anotado como mejora `#19` en `mejoras-e-issues.md` crear un generador propio más detallado a futuro.

### 2. Base de Datos Supabase PostgreSQL y API Modular (`Kymos-Backend`)
- Pool `pg` con soporte estricto de `DB_SCHEMA` en `src/db/pool.js` (`T-002` completada).
- Migración idempotente `sql/001_world_atlas.sql` con **RLS habilitado** (`world_config`, `world_continents`, `world_regions`, `world_settlement_plans`, `world_settlements`, `world_routes`, `player_world_discovery`).
- Seeder idempotente `scripts/seed-world.js` ejecutado únicamente sobre **`DB_SCHEMA=dev`**: `{ continents: 6, regions: 35, settlements: 615, routes: 641, plans: 1 }`.
- API `src/modules/world/`: `GET /api/world?scope=dev|playable`, `PUT /api/world`, `GET /api/world/routes`, `GET /api/world/travel/quote` (motor Dijkstra tierra+mar), `PATCH /api/world/*`, `GET/PUT /api/world/discovery/:playerId`.

### 3. Editor del Mundo Dev (`#dev-world`) y Mapa del Jugador In-Game (`M`)
- **Editor del Mundo (`#dev-world`):** zoom máximo limitado a **`150%`**, ficha visible con dimensiones globales, conexión en vivo contra **Supabase (`dev`)** + respaldo local `world-atlas.json`, edición de **Historia / Lore**, **Recursos** y **Datos relevantes**, listado de rutas por pueblo y pestaña **Rutas** con simulador de viaje en `km`.
- **Mapa del Mundo en partida (`🗺` en HUD, tecla `M`, y menú de pausa):**
  - **Vista Jugador (estilo *Genshin Impact*):** enfocado en la región habilitada, mapa oscurecido dejando ver contornos tierra/agua, máscara radial SVG para zonas descubiertas y etiquetas **`???`** para lugares no descubiertos ni mencionados.
  - **Toggle solo-dev (`import.meta.env.DEV`):** alterna entre *Vista Jugador (Versión actual)* y *Mapa completo (Dev)*, con botones para simular mención y descubrimiento.

### 4. Calidad verificada al checkpoint
- **`Kymos-Backend`:** `10/10` tests en memoria (`npm test`), `npm run check` en verde y smoke test real contra Supabase `dev` OK.
- **`Kymos-Frontend`:** `14/14` archivos · `107/107` tests en verde (`npm test`) y `npm run build` limpio (`1.75s`).

---

## Para continuar mañana en `#008`
- Revisar en navegador el Editor del Mundo (`http://localhost:5173/#dev-world`) y el Mapa del Jugador (`M` en partida) y aplicar las mejoras / nuevas capacidades que defina el usuario antes de cerrar `#008`.
- **Pendiente para antes del pasaje futuro a `develop`/`main`:** aplicar `sql/001_world_atlas.sql` y `seed-world.js` en `develop` / `public` cuando corresponda, y activar `gestionar-versiones` (SemVer + `CHANGELOG.md` + notas de versión).

---

## Referencias rápidas
- Hito Frontend `#008` (en curso): [08 - Editor del Mundo, Métricas Reales, Rutas de Viaje y Mapa del Jugador.md](./08%20-%20Editor%20del%20Mundo%2C%20M%C3%A9tricas%20Reales%2C%20Rutas%20de%20Viaje%20y%20Mapa%20del%20Jugador.md)
- Hito Backend `#008` (en curso): [../../Kymos-Backend/docs/04 - Atlas del Mundo en Supabase, Rutas en km y API de Viajes.md](../../Kymos-Backend/docs/04%20-%20Atlas%20del%20Mundo%20en%20Supabase%2C%20Rutas%20en%20km%20y%20API%20de%20Viajes.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Mejoras futuras (incluye `#19` generador propio de pueblos/ciudades): [mejoras-e-issues.md](./mejoras-e-issues.md)
