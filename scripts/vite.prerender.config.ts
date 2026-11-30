import { defineConfig } from 'vite';

// 只用于构建预渲染脚本：把 React 页面渲染成 HTML 字符串，回填到 dist 的入口页面。
export default defineConfig({
  publicDir: false,
  build: {
    ssr: 'scripts/prerender.tsx',
    outDir: '.prerender',
    emptyOutDir: true,
    target: 'node20',
    rollupOptions: {
      output: { entryFileNames: 'prerender.mjs' },
    },
  },
});
