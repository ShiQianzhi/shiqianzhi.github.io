import type { ReactElement } from 'react';
import { SiteNav, type NavActive } from './components/SiteNav';
import { HomePage } from './pages/HomePage';
import { AtlasPage } from './pages/AtlasPage';
import { CareerPage } from './pages/CareerPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { ArticlePage } from './pages/ArticlePage';
import { aiAtlas, csAtlas, worldAtlas } from './data/atlas';

export type PageEntry = {
  /** 浏览器路径（去掉尾部斜杠后比较）。 */
  path: string;
  /** 构建输出中的 HTML 文件，用于预渲染回填。 */
  html: string;
  active: NavActive;
  element: ReactElement;
};

export const ENTRIES: PageEntry[] = [
  { path: '/', html: 'index.html', active: 'home', element: <HomePage /> },
  {
    path: '/knowledge.html',
    html: 'knowledge.html',
    active: 'knowledge',
    element: <AtlasPage config={worldAtlas} />,
  },
  { path: '/ai.html', html: 'ai.html', active: 'ai', element: <AtlasPage config={aiAtlas} /> },
  { path: '/cs.html', html: 'cs.html', active: 'cs', element: <AtlasPage config={csAtlas} /> },
  { path: '/career.html', html: 'career.html', active: 'career', element: <CareerPage /> },
  { path: '/articles', html: 'articles/index.html', active: 'articles', element: <ArticlesPage /> },
  {
    path: '/articles/go-design-and-implementation.html',
    html: 'articles/go-design-and-implementation.html',
    active: 'articles',
    element: <ArticlePage />,
  },
];

export function resolveEntry(pathname: string): PageEntry {
  // 归一化尾部斜杠与 /index.html，保证 /articles、/articles/、/articles/index.html 命中同一入口。
  const path = (pathname.replace(/\/+$/, '') || '/').replace(/\/index\.html$/, '') || '/';
  return ENTRIES.find((entry) => entry.path === path) ?? ENTRIES[0];
}

export function App({ entry }: { entry: PageEntry }) {
  return (
    <>
      <SiteNav active={entry.active} />
      {entry.element}
    </>
  );
}
