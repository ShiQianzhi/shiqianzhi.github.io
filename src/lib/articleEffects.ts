import { useEffect } from 'react';

declare global {
  interface Window {
    hljs?: {
      getLanguage: (name: string) => unknown;
      highlightElement: (element: HTMLElement) => void;
    };
  }
}

const TEXT_LANGS = new Set(['text', 'txt', 'plain', 'plaintext', 'mermaid', 'diagram', 'output', 'log']);

function highlightBlocks() {
  const hljs = window.hljs;
  if (!hljs) return;

  document.querySelectorAll<HTMLElement>('pre code').forEach((block) => {
    const languageClass = Array.from(block.classList).find((name) => name.startsWith('language-'));
    if (languageClass) {
      let language = languageClass.slice('language-'.length).toLowerCase();
      if (TEXT_LANGS.has(language)) language = 'plaintext';
      else if (language !== 'plaintext' && !hljs.getLanguage(language)) language = 'plaintext';

      block.classList.remove(languageClass);
      block.classList.add(`language-${language}`);
    }
    hljs.highlightElement(block);
  });
}

/** 横向溢出的图解与表格：补一条「左右滑动」提示，避免内容被裁切得莫名其妙。 */
function syncScrollHints() {
  document.querySelectorAll<HTMLElement>('.fig, .table-wrap').forEach((block) => {
    const next = block.nextElementSibling;
    const hint = next instanceof HTMLElement && next.classList.contains('scroll-hint') ? next : null;
    const overflowing = block.scrollWidth > block.clientWidth + 1;

    if (overflowing && !hint) {
      const node = document.createElement('div');
      node.className = 'scroll-hint';
      node.textContent = block.classList.contains('fig') ? '左右滑动查看完整图解' : '左右滑动查看完整表格';
      block.after(node);
    } else if (!overflowing && hint) {
      hint.remove();
    }
  });
}

/** 文章页：阅读进度、目录高亮与代码高亮。 */
export function useArticleEffects() {
  useEffect(() => {
    const progress = document.getElementById('progress');
    const updateProgress = () => {
      if (!progress) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const width = max > 0 ? (window.scrollY / max) * 100 : 0;
      progress.style.width = `${Math.min(100, Math.max(0, width))}%`;
    };

    const tocLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.toc a'));
    const headings = tocLinks
      .map((link) => document.getElementById(link.getAttribute('href')?.slice(1) ?? ''))
      .filter((heading): heading is HTMLElement => Boolean(heading));

    const observer =
      headings.length > 0
        ? new IntersectionObserver(
            (entries) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  tocLinks.forEach((link) =>
                    link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`),
                  );
                }
              });
            },
            { rootMargin: '-90px 0px -70% 0px', threshold: 0 },
          )
        : null;

    headings.forEach((heading) => observer?.observe(heading));
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', syncScrollHints, { passive: true });
    updateProgress();
    syncScrollHints();

    let cancelled = false;
    let tries = 0;
    const runHighlight = () => {
      if (cancelled) return;
      if (window.hljs) {
        highlightBlocks();
      } else if (tries++ < 40) {
        window.setTimeout(runHighlight, 100);
      }
    };
    runHighlight();

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', syncScrollHints);
    };
  }, []);
}
