import { createRoot, hydrateRoot } from 'react-dom/client';
import { App, resolveEntry } from './app';

const entry = resolveEntry(window.location.pathname);
const container = document.getElementById('root')!;
const app = <App entry={entry} />;

// 构建产物中 root 已由 prerender 预渲染，走水合；开发模式下为空，走客户端渲染。
if (container.firstChild) {
  hydrateRoot(container, app);
} else {
  createRoot(container).render(app);
}
