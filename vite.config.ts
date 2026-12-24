import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));
const webPort = Number(process.env.KESTREL_WEB_PORT ?? 4700);
const gatewayPort = Number(process.env.KESTREL_GATEWAY_PORT ?? 4710);

const proxy = { '/api': `http://127.0.0.1:${gatewayPort}` };

export default defineConfig({
  root: `${root}components/apps/web`,
  plugins: [react()],
  resolve: { alias: { '@kestrel': `${root}components` } },
  server: { port: webPort, strictPort: true, proxy },
  preview: { port: webPort, strictPort: true, proxy },
  build: { outDir: `${root}dist`, emptyOutDir: true, chunkSizeWarningLimit: 700 },
});
