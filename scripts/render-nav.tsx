import fs from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { SiteNav } from '../src/components/SiteNav';

const output = process.argv[2] ?? 'scripts/.generated/blog-nav.json';
const navs: Record<string, string> = {};

// 博客页面位于 blog/ 下，depth 表示从博客根目录向下的层级。
// 生成的链接前缀需要额外回到站点根目录，因此是 depth + 1 个 "../"。
for (let depth = 0; depth <= 8; depth += 1) {
  const root = '../'.repeat(depth + 1);
  navs[String(depth)] = renderToStaticMarkup(<SiteNav active="blog" root={root} />);
}

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(navs, null, 2)}\n`, 'utf8');
console.log(`✓ 生成共享导航：${output}（${Object.keys(navs).length} 种层级）`);
