# Estado Actual y Punto de Reanudación — Kymos

> **Última actualización:** 06/12/2026  
> **Rama activa (espejo en ambos repos):** `005-feature-vertical-slice-mundo-y-personaje`  
> **Repositorios:** `Kymos-Frontend` (Hito `#005` — Primera entrega del Vertical Slice jugable cerrada y pusheada) · `Kymos-Backend` (limpio en rama espejo `005-...`; conexión a Supabase PostgreSQL verificada)  
> **Reglas activas del usuario:**
> - No hacer `git push` ni pasajes a `develop`/`main` de forma automática (solo cuando el usuario lo indique).
> - **El Editor de Mapas de Desarrollador (`src/ui/dev-editor/`, `/#dev`, botón `🛠 Desarrollador`) NO pasa a Producción** (aislado con `import.meta.env.DEV` en `T-014`).

---

## ¿Dónde nos quedamos?

Completamos y validamos en navegador la **primera etapa del Camino A — Vertical Slice jugable (`#005`)** en `Kymos-Frontend`:

- **`T-013` (`MapLoader`) + `T-003` (Escena HD-2D jugable) + `T-004` (Personaje, colisiones y navegación):**
  - El botón **✦ Iniciar aventura** carga de forma diferida los mapas reales de `public/maps/` (con respaldo al valle inicial y selector de escenario dentro del menú de pausa) en una escena HD-2D limpia (`src/scenes/world/`) sin grillas ni herramientas del editor.
  - **Personaje viajero Soft Pixel Art / HD-2D** con animación de caminata/reposo, sombra proyectada y **colisiones reales** (bloqueo de agua, costas diagonales, cercas, cabañas, rocas y troncos de árboles 2×2; paso habilitado y elevado sobre puentes y muelles).
  - **Controles multiplataforma y navegación inteligente:**
    - `WASD` / Flechas + `Shift` para correr + Joystick táctil en móvil/tablet.
    - **Clic izquierdo corto en terreno:** pathfinding **A\*** (8 direcciones, suavizado de línea de vista) con anillo dorado en destino, `Shift` para correr durante la ruta y alerta explicativa de obstáculo si es inalcanzable (`"No es posible llegar ahí por ahora (Obstáculo: Río)"`).
    - **Mantener clic izquierdo en terreno:** seguimiento continuo al cursor (con `Shift` para correr).
    - **Clic izquierdo en objetos interactivos:** abre menú contextual estilo *Los Sims* (`👣 Ir aquí` + acciones temáticas preparadas como `🪓 Talar`, `🎣 Pescar`, `🔨 Inspeccionar y reparar`, `🌾 Sembrar semillas`).
  - **Cámara y HUD pulidos:** rotación con `Q`/`E` o **clic en la rueda del mouse**, paneo temporal con **clic derecho**, zoom acotado entre **`75%`** y **`250%`**, esquina superior derecha limpia con solo dos iconos (**`⛶`** Pantalla completa + **`☰`** Menú) y sección desplegable **🎥 Cámara** dentro del Menú con lectura de ángulo/zoom y 3 deslizadores persistentes de velocidad (`CameraSettingsStore`).
- **Calidad verificada:** **`10` archivos / `50` tests en verde** (`npm test`) y **`npm run build`** limpio sin rastros del editor de desarrollo en `dist/`.

---

## Qué pasos siguen

1. **Integración opcional de rama `#005` → `develop`** cuando el usuario lo indique (o continuar agregando el siguiente paso del Camino A sobre una nueva rama `#006`).
2. **Siguientes hitos de jugabilidad (Camino A):**
   - `T-005` (**Granja interactiva**): activar la siembra, riego y crecimiento sobre las parcelas de `Tierra Arada` (conectando las acciones del menú contextual de huerta).
   - `T-006` (**Libro de Tareas y primer NPC**): misiones iniciales y diálogos narrativos.
   - Mejoras de diseño y editor anotadas en backlog: `T-015` (variantes de tamaño `<nombre>_WxH` y 4 flechas en `Seleccionar`), `T-017` (reglas de colocación por superficie), `T-016` (más variedad de flora/objetos) y `T-018` (animaciones ambientales en juego).
3. **Camino B — Cuentas y Persistencia en la nube (Supabase + Backend):**
   - `Kymos-Backend` `T-002` + `T-003` (schemas `dev`/`develop`, `src/db/`, migraciones `players` y `saves`) y `Kymos-Frontend` `T-002` + `T-007` (Login Google/Email y sincronización).

---

## Referencias rápidas
- Hito actual documentado: [05 - Vertical Slice jugable, mundo HD-2D, personaje y navegación.md](./05%20-%20Vertical%20Slice%20jugable%2C%20mundo%20HD-2D%2C%20personaje%20y%20navegaci%C3%B3n.md)
- Tablero de tareas Frontend: [tareas-pendientes.md](./tareas-pendientes.md)
- Tablero de tareas Backend: [../../Kymos-Backend/docs/tareas-pendientes.md](../../Kymos-Backend/docs/tareas-pendientes.md)
- Bugs resueltos: [bugs-y-errores.md](./bugs-y-errores.md)
- Mejoras futuras: [mejoras-e-issues.md](./mejoras-e-issues.md)
