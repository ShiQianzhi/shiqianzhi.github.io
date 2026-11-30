import { useState } from 'react';

export type NavActive = 'home' | 'knowledge' | 'cs' | 'ai' | 'career' | 'blog' | 'articles';

type SiteNavProps = {
  active?: NavActive;
  /** 站点根目录前缀。React 页面用 "/"，博客静态页用相对路径。 */
  root?: string;
};

type AtlasKey = Extract<NavActive, 'knowledge' | 'cs' | 'ai' | 'career'>;

type AtlasGroup = {
  key: AtlasKey;
  title: string;
  note: string;
  file: string;
  links: readonly (readonly [label: string, hash: string])[];
};

const ATLAS_GROUPS: readonly AtlasGroup[] = [
  {
    key: 'knowledge',
    title: '世界知识体系',
    note: '五大知识域 · 交叉与前沿',
    file: 'knowledge.html',
    links: [
      ['元认知层 · 我们如何知道', '#meta'],
      ['五大知识域', '#domains'],
      ['交叉与前沿', '#cross'],
      ['三条贯穿轴', '#axes'],
      ['问题定位器', '#finder'],
    ],
  },
  {
    key: 'cs',
    title: '计算机科学与技术',
    note: '六大领域 · 从理论到系统',
    file: 'cs.html',
    links: [
      ['问题层 · 先定义问题', '#meta'],
      ['六大核心领域', '#domains'],
      ['交叉与前沿', '#cross'],
      ['三条纵向坐标', '#axes'],
      ['问题定位器', '#finder'],
    ],
  },
  {
    key: 'ai',
    title: '人工智能知识体系',
    note: '六大核心领域 · 三条坐标',
    file: 'ai.html',
    links: [
      ['问题层 · 先定义问题', '#meta'],
      ['六大核心领域', '#domains'],
      ['交叉与前沿', '#cross'],
      ['三条纵向坐标', '#axes'],
      ['问题定位器', '#finder'],
    ],
  },
  {
    key: 'career',
    title: '世界职业体系',
    note: '10 大类 · 90 个职业',
    file: 'career.html',
    links: [
      ['按大类浏览', '#nav'],
      ['三条定位轴', '#axes'],
    ],
  },
];

export function SiteNav({ active, root = '/' }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const atlasActive = active === 'knowledge' || active === 'cs' || active === 'ai' || active === 'career';

  return (
    <nav className="site-nav">
      <div className="nav-inner">
        <a className="brand" href={`${root}index.html`} onClick={close}>
          <span className="mark" />
          shiqianzhi
          <em>知识地图</em>
        </a>
        <button
          className={`menu-btn${open ? ' open' : ''}`}
          id="menuBtn"
          type="button"
          aria-label="展开导航"
          aria-expanded={open}
          aria-controls="navLinks"
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className={`nav-links${open ? ' open' : ''}`} id="navLinks">
          <a className={active === 'home' ? 'active' : undefined} href={`${root}index.html`} onClick={close}>
            首页
          </a>
          <div className="nav-drop nav-mega">
            <a
              className={atlasActive ? 'active' : undefined}
              href={`${root}knowledge.html`}
              onClick={close}
              aria-haspopup="true"
            >
              知识图谱 <span className="caret" />
            </a>
            <div className="drop-panel mega-panel">
              {ATLAS_GROUPS.map((group) => (
                <div className="mega-col" key={group.key}>
                  <a
                    className={`mega-head${active === group.key ? ' active' : ''}`}
                    href={`${root}${group.file}`}
                    onClick={close}
                  >
                    <b>{group.title}</b>
                    <em>{group.note}</em>
                  </a>
                  <div className="mega-links">
                    {group.links.map(([label, hash]) => (
                      <a href={`${root}${group.file}${hash}`} key={hash} onClick={close}>
                        {label}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <a className={active === 'blog' ? 'active' : undefined} href={`${root}blog/index.html`} onClick={close}>
            博客
          </a>
          <a className={active === 'articles' ? 'active' : undefined} href={`${root}articles/index.html`} onClick={close}>
            文章专栏
          </a>
        </div>
      </div>
    </nav>
  );
}
