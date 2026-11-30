import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const root = import.meta.dirname;

export default defineConfig({
  plugins: [react()],
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        knowledge: resolve(root, 'knowledge.html'),
        ai: resolve(root, 'ai.html'),
        cs: resolve(root, 'cs.html'),
        career: resolve(root, 'career.html'),
        articles: resolve(root, 'articles/index.html'),
        goArticle: resolve(root, 'articles/go-design-and-implementation.html'),
      },
    },
  },
});
