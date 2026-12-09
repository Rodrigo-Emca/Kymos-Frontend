import {
  cloneWorldAtlas,
  validateWorldAtlas,
  type WorldAtlasDocument,
} from '../../core/world-atlas';

const DEV_WORLD_ENDPOINT = '/__dev/world';
const PUBLIC_ATLAS_URL = './world/world-atlas.json';

export type SaveWorldAtlasOutcome =
  | { ok: true; atlas: WorldAtlasDocument; persistedToDisk: boolean }
  | { ok: false; error: string };

/**
 * Repositorio exclusivo de desarrollo (`import.meta.env.DEV`) para leer y guardar
 * `public/world/world-atlas.json` mediante el middleware Vite `/__dev/world`.
 */
export class DevWorldRepository {
  public async loadAtlas(): Promise<WorldAtlasDocument | null> {
    try {
      const res = await fetch(DEV_WORLD_ENDPOINT, { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; atlas?: WorldAtlasDocument };
        if (data.ok && data.atlas) {
          return cloneWorldAtlas(data.atlas);
        }
      }
    } catch {
      // Fallback a archivo estático si el middleware dev no responde
    }

    try {
      const res = await fetch(PUBLIC_ATLAS_URL, { cache: 'no-store' });
      if (!res.ok) return null;
      const atlas = (await res.json()) as WorldAtlasDocument;
      return cloneWorldAtlas(atlas);
    } catch {
      return null;
    }
  }

  public async saveAtlas(atlas: WorldAtlasDocument): Promise<SaveWorldAtlasOutcome> {
    const cleaned = cloneWorldAtlas(atlas);
    cleaned.world.name = cleaned.world.name.trim();
    cleaned.world.subtitle = cleaned.world.subtitle.trim();
    cleaned.updatedAt = new Date().toISOString();

    const check = validateWorldAtlas(cleaned);
    if (!check.valid) {
      return { ok: false, error: check.errors[0] ?? 'Atlas inválido.' };
    }

    try {
      const res = await fetch(DEV_WORLD_ENDPOINT, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ atlas: cleaned }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        atlas?: WorldAtlasDocument;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.atlas) {
        return { ok: false, error: data.error ?? 'No se pudo guardar world-atlas.json en disco.' };
      }
      return { ok: true, atlas: cloneWorldAtlas(data.atlas), persistedToDisk: true };
    } catch {
      return { ok: true, atlas: cleaned, persistedToDisk: false };
    }
  }
}

export function downloadWorldAtlasJson(atlas: WorldAtlasDocument): void {
  const payload = JSON.stringify(atlas, null, 2) + '\n';
  const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'world-atlas.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
