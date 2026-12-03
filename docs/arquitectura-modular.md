# Arquitectura Modular — Kymos Frontend

Esta guía define cómo organizamos el código de **Kymos-Frontend** para que el proyecto pueda crecer sin convertirse en archivos gigantes difíciles de mantener.

## Principios Fundamentales

1. **Una sola responsabilidad por archivo:** cada archivo resuelve un único problema concreto (ej. solo cielo, solo cabaña, solo menú, solo estado de granja).
2. **Archivos pequeños y quirúrgicos:** apuntar a **~50–220 líneas por módulo**. Si un archivo supera **~250–300 líneas** o mezcla lógica pura con dibujo/DOM, se divide en submódulos dentro de su carpeta.
3. **Lógica de juego desacoplada del navegador (`core/`):** las reglas de negocio (granja, inventario, combate, misiones, economía) **no importan `window`, `document`, Canvas ni Three.js**. Así se prueban rápido con Vitest y se sincronizan limpio con `Kymos-Backend`.
4. **Flujo de dependencias unidireccional (sin ciclos):**
   ```text
   main.ts ─▶ ui/ & scenes/ ─▶ platform/ & core/ ─▶ config/
   ```
   * `config/` y `core/` nunca importan de `scenes/` ni `ui/`.

---

## Mapa de Carpetas (`src/`)

```text
src/
├── main.ts                          # Punto de entrada mínimo (~20 líneas): solo ensambla
├── config/
│   └── theme.ts                     # Paleta oficial ("Valle al Atardecer") y constantes globales
├── core/                            # Lógica pura del juego (100 % testeable sin navegador)
│   ├── types.ts                     # Tipos compartidos (Vector2, StorageLike, AudioSettings...)
│   ├── services/
│   │   └── audio-settings.ts        # Preferencias de audio persistentes
│   └── (futuro: world/, farm/, inventory/, quests/, combat/, save/)
├── platform/                        # Adaptadores de navegador, móvil y Electron (PC)
│   ├── fullscreen.ts                # Fullscreen API y detección de orientación móvil
│   └── touch-joystick.ts            # Joystick virtual analógico 360°
├── scenes/                          # Escenas visuales (divididas por capas independientes)
│   ├── title/                       # Escena animada de la pantalla inicial
│   │   ├── index.ts                 # Orquestador del loop requestAnimationFrame
│   │   ├── constants.ts             # Dimensiones y helpers geométricos
│   │   ├── particles.ts             # Generadores de nubes, estrellas, aves, humo y luciérnagas
│   │   ├── sky-layer.ts             # Cielo, sol, estrellas, nubes y aves
│   │   ├── landscape-layer.ts       # Montañas, bruma, colinas, arroyo, sendero y árboles
│   │   ├── props-layer.ts           # Arco de piedra rúnico y parcela de huerta
│   │   ├── cottage-layer.ts         # Cabaña 3/4, ventanas iluminadas y farol
│   │   └── foreground-layer.ts      # Humo, pasto, flores, luciérnagas y grano sutil
│   └── (futuro: world/ con capas Three.js: camera, terrain, player-mesh, lighting...)
├── ui/                              # Controladores de interfaz HTML/CSS superpuesta
│   ├── title-menu/
│   │   └── title-menu.controller.ts # Navegación del menú inicial, teclado y avisos
│   └── (futuro: hud/, quest-book/, dialog/, auth/, settings/)
└── styles/                          # Hojas de estilo separadas por responsabilidad
    ├── tokens.css                   # Variables CSS de paleta y tipografías
    ├── base.css                     # Reset global y utilidades comunes
    └── title-screen.css             # Estilos exclusivos de la pantalla de título
```

---

## Receta rápida: ¿Dónde pongo cada archivo nuevo?

| Si necesito agregar... | Va en... | Regla clave |
| :--- | :--- | :--- |
| Reglas de cultivo, inventario, misiones o combate | `src/core/<sistema>/` | Código TS puro + test en `tests/` sin DOM. |
| Cliente HTTP / Auth hacia `Kymos-Backend` o Supabase | `src/core/services/` o `src/services/` | Sin lógica visual; fácil de mockear en tests. |
| Nueva capa visual 2D o 3D (Three.js) | `src/scenes/<escena>/<capa>.ts` | Solo renderizado; lee estado desde `core/`. |
| Nueva pantalla o modal (Libro de Tareas, Ajustes, Login) | `src/ui/<componente>/` + `src/styles/<componente>.css` | Controlador pequeño separado del CSS. |
| Ajuste de móvil, controles táctiles o Electron | `src/platform/` | Encapsula APIs del navegador/SO. |
