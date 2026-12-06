# 06 - Biblia de personajes y piloto Billboard HD-2D (Vulpes-Cervus)

- **Fecha:** 2026-12-06
- **Versión:** v0.1.0 *(en desarrollo sobre rama `006-feature-seleccion-y-creacion-de-personajes`)*
- **Tipo:** Feature

## 1. Problema / Mejora que dispara este desarrollo

Hasta el hito `#005`, el personaje jugable del Vertical Slice era un placeholder armado con cubos 3D (`BoxGeometry`), visualmente desconectado de la dirección de arte **Soft Pixel Art / HD-2D** del valle y sin reflejar todavía el sistema de **especies híbridas bípedas** de Kymos. Adicionalmente:

- Las reglas de diseño de personajes vivían únicamente en un borrador `.docx` externo.
- Las carpetas de borradores conceptuales (`public/concepts/escenarios/` y `public/concepts/personajes/`, ~12.8 MB en conjunto) estaban ubicadas dentro de `public/`, provocando que Vite las copiara innecesariamente al build de producción (`dist/`).
- Antes de producir múltiples personajes y construir la pantalla de creación en **Iniciar nueva aventura**, era indispensable validar en el mapa real el formato técnico de renderizado y animación (caminar, correr, girar la cámara 360° con `Q`/`E`) con un primer personaje piloto.

## 2. Solución / Desarrollo implementado

Se estableció la documentación maestra de personajes, se limpió `public/` de borradores de referencia y se completó el **Paso 1 (Laboratorio de Personaje en Mapa)** con **`Vulpes-Cervus` (Zorro + Ciervo)** vestido con la **túnica inicial básica común** (lino natural con cinturón de cuerda trenzada, manos vacías):

1. **Biblia de Personajes y limpieza de `public/`:**
   - Consolidación de la guía oficial en `docs/biblia-de-personajes.md`: mandamientos inamovibles (anatomía 100 % bípeda, catálogo cerrado pre-diseñado, Soft Pixel Art, vestimenta inicial común, acceso abierto a roles, 8 stats base inmutables y nomenclatura latina con orden flexible/eufónico para las 9 especies base y los 36 híbridos simétricos).
   - Traslado de todo `public/concepts/` (`escenarios/`, `personajes/` y galerías internas) a `Kymos/referencias/concepts/` (fuera de Git y de `dist/`), reduciendo ~12.8 MB del build final.
2. **Pipeline Soft Pixel Art y Set Piloto de 3 Personajes (`T-020` · Pasos 1 y 2):**
   - **Paso 1 (`Vulpes-Cervus` · Zorro + Ciervo):** Generación y procesamiento de spritesheet `3×3` (`576×576`, celdas `192×192` transparentes, `232 KB`) con Fila 0 Frente, Fila 1 Perfil derecho (espejable a izquierda) y Fila 2 Espalda (Reposo, Paso A y Paso B), más retrato frontal `256×256` (`56.8 KB`). Ajuste de calidad tras prueba visual en navegador: anclaje horizontal de cada frame al **eje central de la cabeza/torso** (eliminando desplazamientos laterales causados por el movimiento de la cola), estabilización frontal de cabeza/hombros al caminar hacia la cámara y eliminación del balanceo `rotation.z` en vistas frontal/espalda.
   - **Paso 2 (`Procyon-Bubo` · Mapache + Búho y `Procyon-Hydrochoerus` · Mapache + Carpincho):** Generación y recorte del set piloto de 3 siluetas bien contrastantes (esbelto con astas, alado con pico/garras y robusto redondeado), todos vistiendo exactamente la misma **túnica inicial de lino color crema con cinturón de cuerda de cáñamo y manos vacías**. Se normalizó la altura del cuerpo sin astas (`MaxHeightPx` `150–154 px` con pies fijos en `baselineY = 182`) para que la línea de ojos, hombros, cinturón y densidad de píxel coincidan 1:1 en el mundo 3D y en los retratos `256×256` (`procyon-bubo`: `251.7 KB` + `35.2 KB`; `procyon-hydrochoerus`: `249.1 KB` + `33.3 KB`).
3. **Motor Billboard HD-2D Direccional sincronizado a cámara (`Q`/`E`):**
   - Módulo puro `src/core/world/player-sprite-direction.ts` que calcula la orientación relativa `playerFacingRad - cameraYawRad` con histéresis de `±6°` en diagonales (anti-parpadeo) y secuencia de caminata de 4 tiempos (`Paso A → Neutro → Paso B → Neutro`).
   - Reemplazo del placeholder de cubos en `src/scenes/world/player-mesh.ts` por un Billboard HD-2D Soft Pixel Art con compensación de perspectiva isométrica, sombra de contacto, respiración en reposo, rebote vertical al caminar/correr e inclinación sutil hacia adelante solo en perfil lateral.
   - Sincronización en tiempo real en `src/scenes/world/world-viewport.ts` al moverse y también al rotar la cámara estando quieto (`Q`/`E` o clic en rueda).

- **Archivos afectados:**
  - `docs/biblia-de-personajes.md` — Biblia viva de diseño, nomenclatura latina, matriz de híbridos y plan `#006`.
  - `docs/README.md`, `docs/direccion-de-arte-y-escenarios.md`, `docs/arquitectura-modular.md`, `docs/tareas-pendientes.md`, `docs/ESTADO-ACTUAL.md` — actualización de índices, rutas de referencias y tablero de tareas (`T-019`–`T-022`).
  - `public/concepts/*` — retirados de `public/` y movidos a `Kymos/referencias/concepts/` para no inflar `dist/`.
  - `public/assets/characters/vulpes-cervus/{spritesheet.png, portrait.png}` — atlas `3×3` (`576×576`) y retrato (`256×256`) de **Vulpes-Cervus**.
  - `public/assets/characters/procyon-bubo/{spritesheet.png, portrait.png}` — atlas `3×3` (`576×576`) y retrato (`256×256`) de **Procyon-Bubo**.
  - `public/assets/characters/procyon-hydrochoerus/{spritesheet.png, portrait.png}` — atlas `3×3` (`576×576`) y retrato (`256×256`) de **Procyon-Hydrochoerus**.
  - `src/core/world/player-sprite-direction.ts` — lógica pura de ángulo relativo, histéresis y ciclo de frames.
  - `src/core/world/index.ts` — re-exportación del módulo direccional.
  - `src/scenes/world/player-mesh.ts` — renderizado Billboard HD-2D direccional con soporte para carga de spritesheets por personaje.
  - `src/scenes/world/world-viewport.ts` — paso de `cameraYawRad` al personaje en movimiento y al orbitar cámara.
  - `tests/player-sprite-direction.test.ts` — 9 pruebas unitarias de orientación 360°, histéresis, ciclo de pasos y validación de firma/dimensiones PNG (`576×576` y `256×256`) para los 3 personajes piloto.

## 3. Test

- **Tests automatizados:** `npm --prefix Kymos-Frontend test` → **`11` archivos / `59` tests en verde** (incluyendo los 9 de `tests/player-sprite-direction.test.ts` que validan los 3 personajes piloto).
- **Compilación / Tipado:** `npm --prefix Kymos-Frontend run build` (`tsc --noEmit && vite build --base=./`) → **limpio en `1.99s`**; verificado que `dist/concepts/` ya no se incluye en producción y que el set piloto completo en `dist/assets/characters/` (3 spritesheets + 3 retratos) pesa `~858 KB` totales.
- **Pruebas manuales:** Paso 1 validado en navegador por el usuario sobre el valle jugable HD-2D; Paso 2 validado visualmente en comparativa conjunta sobre césped Kymos con los 3 diseños aprobados por el usuario.
