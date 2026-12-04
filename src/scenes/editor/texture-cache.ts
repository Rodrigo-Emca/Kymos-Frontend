import * as THREE from 'three';

/**
 * Caché de texturas Three.js configuradas para preservar la nitidez Soft Pixel Art / HD-2D.
 */
export class EditorTextureCache {
  private readonly loader = new THREE.TextureLoader();
  private readonly textures = new Map<string, THREE.Texture>();
  private readonly maxAnisotropy: number;

  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = Math.min(4, Math.max(1, maxAnisotropy));
  }

  public getTexture(url: string, onLoad?: (texture: THREE.Texture) => void): THREE.Texture {
    const existing = this.textures.get(url);
    if (existing) {
      if (onLoad && existing.image) {
        onLoad(existing);
      }
      return existing;
    }

    const texture = this.loader.load(url, (loaded) => {
      loaded.needsUpdate = true;
      onLoad?.(loaded);
    });

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = this.maxAnisotropy;

    this.textures.set(url, texture);
    return texture;
  }

  public dispose(): void {
    for (const texture of this.textures.values()) {
      texture.dispose();
    }
    this.textures.clear();
  }
}
