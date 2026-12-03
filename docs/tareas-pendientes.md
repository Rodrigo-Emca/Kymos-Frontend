# Tareas Pendientes — Kymos Frontend

Tablero vivo de tareas planificadas, en curso y completadas de **Kymos-Frontend**. Cada tarea lleva ID correlativo (`T-001`, `T-002`...), prioridad, rama asociada (`#NNN`) y criterio claro de cierre.

## Resumen rápido

| ID | Tarea | Prioridad | Rama | Estado |
| :-: | :--- | :---: | :---: | :--- |
| T-001 | Definir arquitectura modular por capas y sistema de seguimiento en `docs/` | Alta | `#002` | Completada (03/12/2026) |
| T-002 | Integrar pantalla de acceso (Login Google / Email) conectada a Supabase Auth | Alta | Pendiente | Pendiente |
| T-003 | Configurar Three.js y montar la escena 3D base del *Vertical Slice* (terreno, luz y cámara) | Alta | Pendiente | Pendiente |
| T-004 | Implementar movimiento del personaje 3D (teclado PC + joystick táctil móvil) | Alta | Pendiente | Pendiente |
| T-005 | Crear primer módulo de granja (parcelas interactivas en `src/core/farm/`) | Media | Pendiente | Pendiente |
| T-006 | Construir UI del Libro de Tareas y primer diálogo con NPC literario | Media | Pendiente | Pendiente |
| T-007 | Conectar guardado local (PC/caché) + sincronización con `Kymos-Backend` | Alta | Pendiente | Pendiente |

---

### T-001 - Definir arquitectura modular por capas y sistema de seguimiento en `docs/`
- **Prioridad:** Alta
- **Rama:** `002-refactor-arquitectura-modular-y-documentacion`
- **Estado:** Completada el 03/12/2026
- **Descripción:** Refactorizar `src/` en capas pequeñas (`config/`, `core/`, `platform/`, `scenes/title/`, `ui/`, `styles/`) y establecer tableros de tareas, bugs y mejoras.
- **Criterio de cierre:** Ningún archivo monolítico en `src/`, documentación en `docs/arquitectura-modular.md` y suite `npm test` + `npm run build` en verde.

---

### T-002 - Integrar pantalla de acceso (Login Google / Email) conectada a Supabase Auth
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Conectar el botón **Cuenta · Google / Email** del menú inicial con Supabase Auth (usando únicamente `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`) y mostrar sesión activa.
- **Criterio de cierre:** Inicio y cierre de sesión funcionales con Email y Google en navegador/móvil, con pruebas unitarias del servicio de sesión.

---

### T-003 - Configurar Three.js y montar la escena 3D base del *Vertical Slice*
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Instalar `three` + `@types/three` y crear `src/scenes/world/` dividido en módulos pequeños (escena, iluminación cálida de la paleta Kymos, cámara y terreno inicial).
- **Criterio de cierre:** Transición desde **Iniciar aventura** hacia el mini-valle 3D a 60 FPS en navegador y móvil.

---

### T-004 - Implementar movimiento del personaje 3D (teclado PC + joystick táctil móvil)
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Reutilizar `src/platform/touch-joystick.ts` y sumar controlador de teclado WASD/Flechas desacoplado para mover el personaje con colisiones básicas en el valle.
- **Criterio de cierre:** Movimiento fluido en 360° en PC y móvil con pruebas unitarias de física/límites en `src/core/`.

---

### T-005 - Crear primer módulo de granja (parcelas interactivas en `src/core/farm/`)
- **Prioridad:** Media
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Implementar estados de cultivo (vacío, sembrado, regado, listo para cosechar) en lógica pura y reflejarlos visualmente en la escena 3D.
- **Criterio de cierre:** Tests unitarios completos del ciclo de cultivo + interacción funcional en escena.

---

### T-006 - Construir UI del Libro de Tareas y primer diálogo con NPC literario
- **Prioridad:** Media
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Crear `src/core/quests/` y los paneles HTML/CSS `src/ui/quest-book/` y `src/ui/dialog/` con la primera misión narrativa jugable.
- **Criterio de cierre:** Aceptar, avanzar y completar una misión desde el NPC viendo el progreso reflejado en el Libro de Tareas.

---

### T-007 - Conectar guardado local (PC/caché) + sincronización con `Kymos-Backend`
- **Prioridad:** Alta
- **Rama:** Por asignar
- **Estado:** Pendiente
- **Descripción:** Implementar `SaveManager` con `saveVersion` y `updatedAt` para guardar en nube (navegador) y local + sync (Electron) con detección de conflictos.
- **Criterio de cierre:** Pruebas unitarias de resolución de conflictos y persistencia real probada contra `Kymos-Backend` (`DB_SCHEMA=dev`).
