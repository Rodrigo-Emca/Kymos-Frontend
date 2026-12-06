import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createDevMapsPlugin } from './scripts/vite-dev-maps-plugin.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const mapsDir = resolve(__dirname, 'public', 'maps');

// Configuración específica para desarrollo local y túneles (Cloudflare, ngrok, VS Code Dev Tunnels)
export default {
  plugins: [createDevMapsPlugin(mapsDir)],
  server: {
    host: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
};
