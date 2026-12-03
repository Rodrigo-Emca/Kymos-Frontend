# Registro de Bugs y Errores — Kymos Frontend

Historial vivo de errores detectados en **Kymos-Frontend**, su causa raíz, solución aplicada y validación de regresión. Numeración correlativa `B-001`, `B-002`...

## Resumen rápido

| ID | Bug / Error | Severidad | Estado | Rama de corrección |
| :-: | :--- | :---: | :--- | :---: |
| B-001 | `tests/audio-settings.test.ts` falló tras eliminar `src/records.ts` y renombrar la clave de storage | Media | Resuelto (03/12/2026) | `#001` |

---

### B-001 - `tests/audio-settings.test.ts` falló tras eliminar `src/records.ts` y renombrar la clave de storage

- **Severidad:** Media
- **Estado:** Resuelto el 03/12/2026 en `#001` (`001-inicio-de-proyecto`)
- **Módulo afectado:** `src/core/services/audio-settings.ts`, `tests/audio-settings.test.ts`

#### 1. Síntoma y pasos para reproducir
Al ejecutar `npm test` y `npm run build` tras limpiar el prototipo anterior, TypeScript reportó `TS2307: Cannot find module '../src/records'` y el test de carga de JSON corrupto esperaba la clave antigua `videojuego_2d_audio_settings`.

#### 2. Causa raíz
`audio-settings.ts` y su test tenían acoplamiento al módulo eliminado `records.ts` (por el tipo `StorageLike`) y a la clave de almacenamiento del prototipo previo.

#### 3. Solución y verificación de regresión
Se centralizó `StorageLike` en `src/core/types.ts`, se actualizó la clave a `kymos_audio_settings` en el servicio y en el test, y se validó con `npm test` (12/12 aprobados) y `npm run build`.
