import articleHtml from '../content/go-article.html?raw';
import { useArticleEffects } from '../lib/articleEffects';

export function ArticlePage() {
  useArticleEffects();
  return <div className="article-page" dangerouslySetInnerHTML={{ __html: articleHtml }} />;
}
