import { Fragment, useMemo, useState, type CSSProperties } from 'react';
import type { AtlasConfig, AtlasDomain, AtlasField, AtlasFinder } from '../data/atlas';

type DomainMatch = {
  hit: boolean;
  fieldHits: Set<string>;
  itemHits: Set<string>;
};

function matchAtlas(config: AtlasConfig, rawQuery: string) {
  const q = rawQuery.trim().toLowerCase();
  const domains = new Map<string, DomainMatch>();
  let count = 0;

  for (const domain of config.domains.items) {
    const nameHit = !q || (domain.name + domain.en).toLowerCase().includes(q);
    const fieldHits = new Set<string>();
    const itemHits = new Set<string>();
    let domainHit = false;

    for (const field of domain.fields) {
      let fieldHit = false;
      for (const item of field.i) {
        const hit = !q || nameHit || item.toLowerCase().includes(q);
        if (hit) {
          itemHits.add(item);
          count += q ? 1 : 0;
          fieldHit = true;
          domainHit = true;
        }
      }
      if (fieldHit) fieldHits.add(field.n);
    }

    domains.set(domain.id, { hit: !q || domainHit, fieldHits, itemHits });
  }

  const metaHits = new Set<string>();
  if (q) {
    for (const chip of config.meta.chips) {
      if (chip.toLowerCase().includes(q)) {
        metaHits.add(chip);
        count++;
      }
    }
  }

  const crossFieldHits = new Set<string>();
  if (q) {
    for (const field of config.cross.fields) {
      let hit = false;
      for (const item of field.i) {
        if (item.toLowerCase().includes(q)) {
          hit = true;
          count++;
        }
      }
      if (hit) crossFieldHits.add(field.n);
    }
  }

  const crossItemHits = new Set<string>();
  if (q) {
    for (const item of config.cross.items) {
      if ((item.n + item.d).toLowerCase().includes(q)) {
        crossItemHits.add(item.n);
        count++;
      }
    }
  }

  return { q, domains, metaHits, crossFieldHits, crossItemHits, count };
}

function DomainCard({
  domain,
  match,
  query,
  finder,
  closed,
  onToggle,
}: {
  domain: AtlasDomain;
  match: DomainMatch;
  query: string;
  finder: AtlasFinder | null;
  closed: boolean;
  onToggle: () => void;
}) {
  const finderDim = finder ? finder.target !== 'domains' || !finder.keys.includes(domain.id) : false;
  const dim = (query !== '' && !match.hit) || finderDim;
  const lit = finder?.target === 'domains' && finder.keys.includes(domain.id);
  const isClosed = closed && !(query !== '' && match.hit);

  return (
    <div
      className={`domain${isClosed ? ' closed' : ''}${dim ? ' dim' : ''}${lit ? ' lit' : ''}`}
      style={{ '--c': domain.c } as CSSProperties}
      data-id={domain.id}
    >
      <div className="d-head" onClick={onToggle}>
        <div className="d-num">{domain.num}</div>
        <div className="d-title">
          <h3>{domain.name}</h3>
          <div className="d-en">{domain.en}</div>
          <div className="d-tag">{domain.tag}</div>
        </div>
        <div className="d-count">{domain.fields.length} 方向</div>
        <div className="chev" />
      </div>
      <div className="fields">
        {domain.fields.map((field) => {
          const fieldHit = query === '' || match.fieldHits.has(field.n);
          return (
            <div className={`field${fieldHit ? '' : ' dim'}`} data-f={field.n} key={field.n}>
              <div className="fname">
                {field.n}
                <i>{field.i.length} 项</i>
              </div>
              <div className="items">
                {field.i.map((item) => {
                  const hit = query !== '' && match.itemHits.has(item);
                  const itemDim = query !== '' && !hit;
                  return (
                    <span className={`${hit ? 'hit2' : ''}${itemDim ? ' dim' : ''}`} data-t={item} key={item}>
                      {item}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CrossField({ field, query, hit }: { field: AtlasField; query: string; hit: boolean }) {
  return (
    <div className={`cf${query !== '' && !hit ? ' dim' : ''}`} data-f={field.n}>
      <b>{field.n}</b>
      <div className="items">
        {field.i.map((item) => {
          const itemHit = query !== '' && item.toLowerCase().includes(query.trim().toLowerCase());
          return (
            <span className={itemHit ? 'hit2' : ''} data-t={item} key={item}>
              {item}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function AtlasPage({ config }: { config: AtlasConfig }) {
  const [query, setQuery] = useState('');
  const [closed, setClosed] = useState<Set<string>>(new Set());
  const [finder, setFinder] = useState<AtlasFinder | null>(null);

  const match = useMemo(() => matchAtlas(config, query), [config, query]);
  const q = match.q;

  const totalFields = config.domains.items.reduce((sum, domain) => sum + domain.fields.length, 0);
  const totalItems = config.domains.items.reduce(
    (sum, domain) => sum + domain.fields.reduce((fieldSum, field) => fieldSum + field.i.length, 0),
    0,
  );
  const totalCross = config.cross.items.length + config.cross.fields.length;

  const allClosed = config.domains.items.every((domain) => closed.has(domain.id));
  const toggleAll = () => {
    setClosed(allClosed ? new Set() : new Set(config.domains.items.map((domain) => domain.id)));
  };
  const toggleDomain = (id: string) => {
    setClosed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectFinder = (item: AtlasFinder) => {
    setFinder((current) => (current?.label === item.label ? null : item));
    setQuery('');
  };

  const finderActive = finder !== null;

  return (
    <>
      <header className="wrap hero">
        <div className="kicker">
          <i />
          {config.kicker}
        </div>
        <h1>
          {config.title}
          <span className="thin">{config.subtitle}</span>
        </h1>
        <p className="lede" dangerouslySetInnerHTML={{ __html: config.ledeHtml }} />
        <div className="stats">
          <div className="stat">
            <b>{config.domains.items.length}</b>
            <span>{config.statsLabels[0]}</span>
          </div>
          <div className="stat">
            <b>{totalFields}</b>
            <span>{config.statsLabels[1]}</span>
          </div>
          <div className="stat">
            <b>{totalItems}</b>
            <span>{config.statsLabels[2]}</span>
          </div>
          <div className="stat">
            <b>{totalCross}</b>
            <span>{config.statsLabels[3]}</span>
          </div>
        </div>
      </header>

      <div className="toolbar">
        <div className="wrap tb-inner">
          <div className="search">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.2-4.2" />
            </svg>
            <input
              type="text"
              value={query}
              placeholder={config.searchPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setFinder(null);
              }}
            />
          </div>
          <button className={`btn${allClosed ? ' on' : ''}`} type="button" onClick={toggleAll}>
            {allClosed ? '全部展开' : '全部收起'}
          </button>
          <span className="hit">{q ? (match.count ? `命中 ${match.count} 处` : '未找到，换个词试试') : ''}</span>
        </div>
      </div>

      <section className="wrap layer" id="meta">
        <div className="layer-head">
          <span className="lv">{config.meta.label}</span>
          <div>
            <h2>{config.meta.title}</h2>
            <p>{config.meta.desc}</p>
          </div>
        </div>
        <div
          className="meta-band"
          style={finder?.target === 'meta' ? { boxShadow: '0 0 0 1.5px #d9b25a' } : undefined}
        >
          <div className="caption">{config.meta.caption}</div>
          <div className="meta-chips">
            {config.meta.chips.map((chip) => (
              <span className={q && match.metaHits.has(chip) ? 'hit2' : ''} data-t={chip} key={chip}>
                {chip}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap layer" id="domains">
        <div className="layer-head">
          <span className="lv">{config.domains.label}</span>
          <div>
            <h2>{config.domains.title}</h2>
            <p>{config.domains.desc}</p>
          </div>
        </div>
        <div className="grid">
          {config.domains.items.map((domain) => (
            <DomainCard
              key={domain.id}
              domain={domain}
              match={match.domains.get(domain.id)!}
              query={q}
              finder={finderActive ? finder : null}
              closed={closed.has(domain.id)}
              onToggle={() => toggleDomain(domain.id)}
            />
          ))}
        </div>
      </section>

      <section className="wrap layer" id="cross">
        <div className="layer-head">
          <span className="lv">{config.cross.label}</span>
          <div>
            <h2>{config.cross.title}</h2>
            <p>{config.cross.desc}</p>
          </div>
        </div>
        <div
          className="cross"
          style={finder?.target === 'cross' ? { boxShadow: '0 0 0 1.5px rgba(79,209,197,.9)' } : undefined}
        >
          <div className="caption">{config.cross.caption1}</div>
          <div className="cross-fields">
            {config.cross.fields.map((field) => (
              <CrossField
                key={field.n}
                field={field}
                query={q}
                hit={q === '' || match.crossFieldHits.has(field.n)}
              />
            ))}
          </div>
          <div
            className="caption"
            style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,.08)' }}
          >
            {config.cross.caption2}
          </div>
          <div className="cross-grid">
            {config.cross.items.map((item) => {
              const itemHit = q !== '' && match.crossItemHits.has(item.n);
              return (
                <div className={`cross-item${itemHit ? ' hitbox' : ''}`} data-t={item.n} key={item.n}>
                  <b>{item.n}</b>
                  <em>{item.d}</em>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="wrap layer" id="axes">
        <div className="layer-head">
          <span className="lv">{config.axes.label}</span>
          <div>
            <h2>{config.axes.title}</h2>
            <p>{config.axes.desc}</p>
          </div>
        </div>
        <div className="axes">
          {config.axes.items.map((axis) => (
            <div className="axis" key={axis.n}>
              <div className="an">
                {axis.n}
                <small>{axis.en}</small>
              </div>
              <div className="steps">
                {axis.steps.map((step, index) => (
                  <Fragment key={step}>
                    {index > 0 && <u>→</u>}
                    <span>{step}</span>
                  </Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap layer" id="finder">
        <div className="layer-head">
          <span className="lv">{config.finder.label}</span>
          <div>
            <h2>{config.finder.title}</h2>
            <p>{config.finder.desc}</p>
          </div>
        </div>
        <div className="finder">
          <div className="finder-q">
            {config.finder.items.map((item) => (
              <button
                className={`fq${finder?.label === item.label ? ' on' : ''}`}
                type="button"
                key={item.label}
                onClick={() => selectFinder(item)}
              >
                <b>{item.label}</b>
                <em>{item.hint}</em>
              </button>
            ))}
          </div>
          <div
            className="finder-out"
            dangerouslySetInnerHTML={{
              __html: finder ? finder.explainHtml : '尚未选择。试着点一个类型，看它会指向哪几层。',
            }}
          />
        </div>
      </section>

      <footer className="wrap foot">
        <span>{config.footer}</span>
        <span>{config.footerTag}</span>
      </footer>
    </>
  );
}
