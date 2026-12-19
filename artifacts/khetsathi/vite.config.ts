import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, loadEnv } from 'vite';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT || '3000';
const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const rawBasePath = process.env.BASE_PATH;
const envDir = path.resolve(import.meta.dirname, '..', '..');

function normalizeEnvValue(name: string, raw: string | undefined): string {
  if (!raw) return '';
  let value = raw.trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  const duplicatedPrefix = `${name}=`;
  if (value.startsWith(duplicatedPrefix)) {
    value = value.slice(duplicatedPrefix.length).trim();
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1).trim();
  }
  return value;
}

export default defineConfig(async ({ mode }) => {
  const fileEnv = loadEnv(mode, envDir, 'VITE_');
  const basePath = rawBasePath || (mode === 'production' ? '/KhetSathi-Hub/' : '/');
  const cleanClerkPubKey = normalizeEnvValue(
    'VITE_CLERK_PUBLISHABLE_KEY',
    process.env.VITE_CLERK_PUBLISHABLE_KEY ?? fileEnv.VITE_CLERK_PUBLISHABLE_KEY,
  );
  const cleanClerkProxyUrl = normalizeEnvValue(
    'VITE_CLERK_PROXY_URL',
    process.env.VITE_CLERK_PROXY_URL ?? fileEnv.VITE_CLERK_PROXY_URL,
  );
  const cleanApiBaseUrl = normalizeEnvValue(
    'VITE_API_BASE_URL',
    process.env.VITE_API_BASE_URL ?? fileEnv.VITE_API_BASE_URL,
  ).replace(/\/+$/, '');

  return {
  base: basePath,
  define: {
    'import.meta.env.VITE_CLERK_PUBLISHABLE_KEY': JSON.stringify(cleanClerkPubKey),
    'import.meta.env.VITE_CLERK_PROXY_URL': JSON.stringify(cleanClerkProxyUrl),
    'import.meta.env.VITE_API_BASE_URL': JSON.stringify(cleanApiBaseUrl),
  },
  plugins: [
    react(),
    tailwindcss({ optimize: false }),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
    dedupe: ['react', 'react-dom', '@tanstack/react-query'],
  },
  root: path.resolve(import.meta.dirname),
  envDir: path.resolve(import.meta.dirname, '..', '..'),
  build: {
    outDir: path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: false,
    host: '0.0.0.0',
    allowedHosts: true,
    hmr: false,
    fs: {
      strict: true,
      allow: [path.resolve(import.meta.dirname, '..', '..')],
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
  };
});
