# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 05/12/2026  
> **Rama activa (espejo en ambos repos):** `004-feature-biblioteca-recursos-y-editor-mapas`  
> **Repositorios:** `Kymos-Frontend` (Fase 4 validada en navegador, lista para commit) · `Kymos-Backend` (limpio en rama espejo; conexión a Supabase PostgreSQL verificada)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática.
> - **El Editor de Mapas de Desarrollador (`src/ui/dev-editor/`, `/#dev`, botón `🛠 Desarrollador`) NO debe pasar a Producción** (`T-014`, mejora `#12`). Para el futuro modo de edición de granja del jugador se reutilizarán solo piezas controladas.

---

## ¿Dónde nos quedamos?

Completamos y validamos en navegador la **Fase 4 (`T-011`)** del **Editor de Mapas HD-2D** en `Kymos-Frontend` (`004-feature-biblioteca-recursos-y-editor-mapas`):

- **Completado y commiteado en `Kymos-Frontend`:**
  - **Fase 4 (`T-011`)** validada en navegador + **Aislamiento automático de Producción (`T-014`)** implementado con `import.meta.env.DEV` (`dist/` excluye por completo `dev-editor.view` y `dev-editor.css`: solo `23.35 kB` JS + `6.77 kB` CSS).
  - **Fix `B-003`:** cambios consecutivos ahora se renderizan al instante (sincronización de referencia `viewport.syncMap()` tras cada `commitStroke()`).
  - **Valores por defecto y HUD estable:** entra en **`↖ Seleccionar`** (cambia a **`✋ Mover`** al levantar objetos), `# Grilla` activa, `◢ Triángulos` inactivo, Biblioteca minimizada como `📚 Biblioteca ▶`, dock de cámara/vista agrupado a la derecha y layout HUD de 3 filas sin solapamientos.
  - **Garra mecánica individual y grupal:** `Clic` levanta un objeto; **`Shift + Clic`** acumula varios (y permite seguir sumando después de levantar); **`Ctrl + Shift + Clic`** selecciona conjuntos conectados del mismo tipo (vallas o huerta completa) y al soltar `Shift` se levantan en bloque respetando posición y orden.
  - **Tierra Arada (Huerta) como objeto cultivable:** movida a `estructuras` (`kind: 'prop'`, `canHostCrops: true`), compatible con `farm-sprouts` (`isCrop: true`) encima.
  - **Pintar unificado en botón desplegable:** **`Pintar`** (`1×1`/`3×3`/`5×5` y triángulos), **`Rectángulo`** por arrastre (`Shift` cuadrado) y **`Rellenar`**, abriendo la Biblioteca filtrada por **Terrenos**.
  - **Borrar inteligente + `Copiar` + `Esc` + Contorno real:** Borrar restaura el terreno base en suelos pintados y pide confirmación modal en objetos; `Esc` cancela cualquier acción activa; al pasar el mouse sobre un objeto se resalta su contorno real (aristas 3D, silueta pixel-perfect en árboles 2D o borde en parcelas).
  - **Verificación:** **8 archivos / 32 pruebas en verde** (`npm test`) · `npm run build` **0 errores**.
- **Base de Datos (`Kymos-Backend`):** conexión TLS a Supabase PostgreSQL (`Session Pooler`) y Auth/REST API verificada en vivo (`200 OK`). Pendiente crear schemas `dev`/`develop` y módulo `src/db/` (`T-002` en Backend).

---

## Qué hacer a continuación

1. **Fase 5 (`T-012`) — Persistencia de mapas del Editor:** guardado múltiple en `localStorage` + exportar e importar archivos `.json` (`kymos-map-v1`) para conservar los escenarios creados en `Kymos-Frontend/public/maps/`.
2. **Backend (`T-002`):** crear schemas `dev`/`develop` en Supabase y módulo `src/db/` con `pg` cuando se avance con persistencia en la nube.

---

## Referencias rápidas
- Historial completo de esta rama: [04 - Biblioteca de recursos, visor HD-2D 3D y editor de mapas.md](./04%20-%20Biblioteca%20de%20recursos%2C%20visor%20HD-2D%203D%20y%20editor%20de%20mapas.md)
- Tablero de tareas: [tareas-pendientes.md](./tareas-pendientes.md) (incluye `T-012` y `T-014`)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md) (`B-001`, `B-002`, `B-003`)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md) (incluye `#12` exclusión en Producción + reutilización parcial para Modo Granja del jugador)
