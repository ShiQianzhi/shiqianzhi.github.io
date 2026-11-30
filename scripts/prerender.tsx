import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { renderToString } from 'react-dom/server';
import { App, ENTRIES } from '../src/app';

const dist = path.resolve('dist');
let failed = false;

for (const entry of ENTRIES) {
  const file = path.join(dist, entry.html);
  const html = readFileSync(file, 'utf8');
  const placeholder = '<div id="root"></div>';

  if (!html.includes(placeholder)) {
    console.error(`[prerender] 未找到占位节点，跳过：${entry.html}`);
    failed = true;
    continue;
  }

  const markup = renderToString(<App entry={entry} />);
  writeFileSync(file, html.replace(placeholder, `<div id="root">${markup}</div>`));
  console.log(`[prerender] ${entry.html} -> ${markup.length} 字符`);
}

if (failed) process.exit(1);
