import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { crx } from '@crxjs/vite-plugin';
import { resolve } from 'path';
import manifest from './manifest.json';

export default defineConfig(({ mode }) => {
  const isDev = mode === 'development';

  // In dev mode, inject host_permissions for Vite HMR connectivity
  const devManifest = isDev
    ? {
        ...manifest,
        host_permissions: ['http://localhost:5173/*'],
      }
    : manifest;

  return {
    plugins: [
      react(),
      crx({ manifest: devManifest }),
    ],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      hmr: {
        port: 5173,
      },
      cors: true,
    },
    build: {
      rollupOptions: {
        input: {
          dashboard: resolve(__dirname, 'src/dashboard/index.html'),
        },
      },
    },
  };
});
