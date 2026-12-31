import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

// Os ficheiros foram subidos soltos na raiz, sem pastas.
// Quando o código pede ./i18n/languages, procura languages.ts na raiz.
const flatFiles = {
  name: 'flat-files',
  enforce: 'pre' as const,
  resolveId(source: string) {
    if (!source.startsWith('.') && !source.startsWith('@/')) return null;
    const base = source.split('/').pop();
    if (!base) return null;
    const exts = ['', '.tsx', '.ts', '.jsx', '.js', '.css', '.json', '.png', '.jpg', '.jpeg', '.svg', '.webp'];
    for (const ext of exts) {
      const candidate = path.resolve(rootDir, base + ext);
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return candidate;
      }
    }
    return null;
  },
};

export default defineConfig(() => {
  return {
    plugins: [flatFiles, react(), tailwindcss()],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
