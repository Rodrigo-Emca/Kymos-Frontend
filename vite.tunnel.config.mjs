// Configuración específica para exponer Vite mediante túneles (Cloudflare, ngrok, VS Code Dev Tunnels)
export default {
  server: {
    host: true,
    allowedHosts: true,
  },
  preview: {
    host: true,
    allowedHosts: true,
  },
};
