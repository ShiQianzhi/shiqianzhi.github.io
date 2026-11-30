import homeHtml from '../content/home-body.html?raw';
import { useReveal } from '../lib/useReveal';

export function HomePage() {
  useReveal();
  return <div className="home-page" dangerouslySetInnerHTML={{ __html: homeHtml }} />;
}
