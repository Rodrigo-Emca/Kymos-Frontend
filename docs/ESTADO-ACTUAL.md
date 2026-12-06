# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 05/12/2026  
> **Rama activa (espejo en ambos repos):** `004-feature-biblioteca-recursos-y-editor-mapas`  
> **Repositorios:** `Kymos-Frontend` (Hito `#004` completo: Fases 1–5 + `T-014` commiteadas y validadas) · `Kymos-Backend` (limpio en rama espejo; conexión a Supabase PostgreSQL verificada)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática.
> - **El Editor de Mapas de Desarrollador (`src/ui/dev-editor/`, `/#dev`, botón `🛠 Desarrollador`) NO pasa a Producción** (ya aislado automáticamente con `import.meta.env.DEV` en `T-014`).

---

## ¿Dónde nos quedamos?

Cerramos por completo el hito **`#004` — Biblioteca de Recursos y Editor de Mapas HD-2D** en `Kymos-Frontend`:

- **Fases 1 a 5 (`T-008` a `T-012`) + Aislamiento de Producción (`T-014`) completadas y validadas en navegador:**
  - Motor puro `kymos-map-v1`, Biblioteca de 31 recursos Soft Pixel Art (con **Tierra Arada** como objeto cultivable compatible con cultivos encima), visor HD-2D híbrido Three.js, herramientas completas (garra mecánica individual/grupal con `Shift+Clic` y `Ctrl+Shift+Clic`, `Pintar` desplegable con `Rectángulo`/`Rellenar`, contorno real en hover, confirmación al borrar objetos).
  - **Persistencia directa en el proyecto (`T-012`):** pantalla previa **Selecciona un mapa para editar** al tocar `🛠 Desarrollador`, sincronización en disco con `Kymos-Frontend/public/maps/*.json` + `index.json` vía plugin solo-dev de Vite (`/__dev/maps`), `💾 Guardar` (`Ctrl+S`), buscador, renombrado, duplicado, eliminar y exportar/importar `.json`. Validado reiniciando ambos servidores desde cero.
  - **Aislamiento de Producción (`T-014`):** `npm run build` compila solo **17 módulos (`23.35 kB` JS + `6.77 kB` CSS)** sin ningún código ni estilo del editor.
  - **Tests:** **9 archivos / 37 pruebas en verde** (`npm test`).
- **Base de Datos (`Kymos-Backend`):** conexión TLS a Supabase PostgreSQL (`Session Pooler`) y Auth/REST API verificada (`200 OK`). Pendiente crear schemas `dev`/`develop` y módulo `src/db/` (`T-002`).

---

## Qué pasos siguen

1. **Integración de rama `#004` (cuando el usuario lo indique):** pasar `004-feature-biblioteca-recursos-y-editor-mapas` → `develop` en espejo en ambos repos (`Kymos-Frontend` y `Kymos-Backend`) y abrir la siguiente rama numerada `#005-...`.
2. **Camino A — Vertical Slice jugable (recomendado para empezar a jugar tus propios mapas):**
   - `T-013` (**Fase 6 · `MapLoader`**): cargar desde **"Iniciar aventura"** un mapa real `.json` creado en `public/maps/` dentro de `src/scenes/world/` reutilizando la cámara HD-2D y el renderizado híbrido.
   - `T-003` + `T-004`: montar la escena jugable del valle + personaje 3D/HD-2D moviéndose con `WASD`/flechas y joystick táctil móvil respetando colisiones (`walkable`).
   - Luego `T-005` (módulo de granja interactivo sobre tus parcelas de Tierra Arada) y `T-006` (Libro de Tareas + primer NPC).
3. **Camino B — Cuentas y Persistencia en la nube (Supabase + Backend):**
   - `Kymos-Backend` `T-002` + `T-003`: crear schemas `dev`/`develop`, módulo `src/db/` con `pg` y migraciones `players` / `saves`.
   - `Kymos-Frontend` `T-002` + `Kymos-Backend` `T-004`/`T-005`: Login Google/Email con Supabase Auth y guardado/sincronización de partidas (`GET/PUT /api/saves`).

---

## Referencias rápidas
- Historial completo de esta rama: [04 - Biblioteca de recursos, visor HD-2D 3D y editor de mapas.md](./04%20-%20Biblioteca%20de%20recursos%2C%20visor%20HD-2D%203D%20y%20editor%20de%20mapas.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md) (`B-001`, `B-002`, `B-003`)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md)
