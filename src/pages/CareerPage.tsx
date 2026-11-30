import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import careersJson from '../data/careers.json';

type AiLevel = '低' | '中' | '高';
type CareerJob = {
  n: string;
  a: string;
  d: string;
  t: string[];
  s: string[];
  p: string;
  y: string;
  r: string;
  rel: string[];
  ai: AiLevel;
};
type CareerGroup = { id: string; name: string; en: string; c: string; desc: string; jobs: CareerJob[] };
type CareerAxis = { n: string; en: string; s: string[] };
type CareerData = { groups: CareerGroup[]; axes: CareerAxis[] };

type IndexedJob = CareerJob & { _g: number; _key: string; _idx: number };

const DATA = careersJson as CareerData;
const ROMAN = ['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ', 'Ⅴ', 'Ⅵ', 'Ⅶ', 'Ⅷ', 'Ⅸ', 'Ⅹ', 'Ⅺ'];

const ALL: IndexedJob[] = [];
DATA.groups.forEach((group, groupIndex) => {
  group.jobs.forEach((job) => {
    ALL.push({ ...job, _g: groupIndex, _key: `${group.id}/${job.n}`, _idx: ALL.length });
  });
});

const AI_NOTE: Record<AiLevel, string> = {
  低: '<b>低。</b>核心判断、责任或现场操作难以被替代，工具主要提升效率，岗位价值稳定。',
  中: '<b>中。</b>常规环节明显自动化，价值向判断、协调与复杂场景集中；不升级就会被压缩。',
  高: '<b>高。</b>标准化环节已被工具替代，需要尽快向定义问题、审校与客户侧迁移。',
};

function jobText(job: CareerJob) {
  return [job.n, job.a, job.d, job.p, job.y, job.r, job.s.join(' '), job.t.join(' '), job.rel.join(' ')]
    .join(' ')
    .toLowerCase();
}

export function CareerPage() {
  const [query, setQuery] = useState('');
  const [aiFilter, setAiFilter] = useState<'all' | AiLevel>('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [activeGroup, setActiveGroup] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return DATA.groups.map((group) =>
      group.jobs.filter((job) => {
        const matchesAi = aiFilter === 'all' || job.ai === aiFilter;
        const matchesKeyword = !keyword || jobText(job).includes(keyword);
        return matchesAi && matchesKeyword;
      }),
    );
  }, [query, aiFilter]);

  const visibleCount = filtered.reduce((sum, jobs) => sum + jobs.length, 0);
  const selectedJob = selectedIdx === null ? null : ALL[selectedIdx];
  const selectedGroup = selectedJob ? DATA.groups[selectedJob._g] : null;

  const openAt = (index: number) => {
    if (index < 0 || index >= ALL.length) return;
    if (selectedIdx === null) {
      lastFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    }
    setSelectedIdx(index);
  };

  const closeModal = () => {
    setSelectedIdx(null);
    if (lastFocusRef.current?.isConnected) {
      lastFocusRef.current.focus({ preventScroll: true });
    }
    lastFocusRef.current = null;
  };

  useEffect(() => {
    if (selectedIdx === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    modalBodyRef.current?.scrollTo({ top: 0 });
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
      if (event.key === 'ArrowLeft' && selectedIdx > 0) openAt(selectedIdx - 1);
      if (event.key === 'ArrowRight' && selectedIdx < ALL.length - 1) openAt(selectedIdx + 1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIdx]);

  const goToGroup = (group: CareerGroup) => {
    const section = document.getElementById(`sec-${group.id}`);
    if (section) {
      window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 138, behavior: 'smooth' });
    }
    setActiveGroup(group.id);
  };

  return (
    <>
      <header className="wrap hero">
        <div className="kicker">
          <i />
          World Career Atlas · 职业地图
        </div>
        <h1>
          世界职业体系
          <span className="thin">按「做什么」与「凭什么准入」划分的 10 大类 · 90 个职业</span>
        </h1>
        <p
          className="lede"
          dangerouslySetInnerHTML={{
            __html:
              '职业不是按学科分的，而是按<em>工作对象</em>、<em>准入方式</em>和<em>结果如何被验证</em>分的。同样是“研究”，高校教授看论文，咨询顾问看客户买单，分析师看市场是否认账——<em>同一份能力，验证机制不同，就是三种职业</em>。',
          }}
        />
        <div className="stats">
          <div className="stat">
            <b>10</b>
            <span>职业大类</span>
          </div>
          <div className="stat">
            <b>{ALL.length}</b>
            <span>具体职业</span>
          </div>
          <div className="stat">
            <b>3</b>
            <span>定位轴</span>
          </div>
          <div className="stat">
            <b>AI</b>
            <span>影响分级</span>
          </div>
        </div>
        <div className="note">
          <b>怎么用：</b>
          点任意职业卡片，弹窗会展开它的定义、日常任务、能力要求、入行路径、收入形态、AI 影响与相邻职业。相邻职业可继续点开，用来找“可迁移的下一步”。
        </div>
      </header>

      <div className="toolbar">
        <div className="wrap tb">
          <div className="search">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.2-4.2" />
            </svg>
            <input
              type="text"
              value={query}
              placeholder="搜职业或能力：律师、SQL、谈判、注册…"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="seg">
            {[
              { value: 'all' as const, label: '全部' },
              { value: '低' as const, label: 'AI 影响低' },
              { value: '中' as const, label: '中等' },
              { value: '高' as const, label: '高' },
            ].map((item) => (
              <button
                className={aiFilter === item.value ? 'on' : undefined}
                type="button"
                key={item.value}
                onClick={() => setAiFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="counter">{`显示 ${visibleCount} / ${ALL.length}`}</span>
        </div>
      </div>

      <div className="wrap layout">
        <aside className="index">
          <div className="ih">按大类浏览</div>
          <div id="nav">
            {DATA.groups.map((group, index) => {
              const count = filtered[index].length;
              return (
                <button
                  className={`nav-item${activeGroup === group.id ? ' active' : ''}`}
                  type="button"
                  key={group.id}
                  onClick={() => goToGroup(group)}
                >
                  <span className="dot" style={{ background: group.c }} />
                  <span>{group.name}</span>
                  <span className="cnt">{count}</span>
                </button>
              );
            })}
          </div>
        </aside>
        <main>
          {DATA.groups.map((group, index) => {
            const jobs = filtered[index];
            return (
              <section
                className={`sec${jobs.length === 0 ? ' hide' : ''}`}
                id={`sec-${group.id}`}
                key={group.id}
                style={{ '--c': group.c } as CSSProperties}
              >
                <div className="sec-head">
                  <div className="sec-num">{ROMAN[index]}</div>
                  <div className="sec-t">
                    <h2>{group.name}</h2>
                    <div className="en">{group.en}</div>
                    <p>{group.desc}</p>
                  </div>
                  <div className="sec-cnt">{group.jobs.length} 个职业</div>
                </div>
                <div className="jobs">
                  {jobs.map((job) => {
                    const indexed = ALL.find((item) => item._key === `${group.id}/${job.n}`)!;
                    return (
                      <button
                        className="job"
                        type="button"
                        key={indexed._key}
                        style={{ '--c': group.c } as CSSProperties}
                        onClick={() => openAt(indexed._idx)}
                      >
                        <div className="row1">
                          <b>{job.n}</b>
                          <span className="en2">{job.a}</span>
                        </div>
                        <div className="d2">{job.d}</div>
                        <div className="foot">
                          <span className={`ai-b ai-${job.ai}`}>AI {job.ai}</span>
                          {job.s.slice(0, 2).map((skill) => (
                            <span className="sk2" key={skill}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </main>
      </div>

      <section className="wrap axes-wrap" id="axes">
        <div className="sec-head" style={{ '--c': '#d9b25a' } as CSSProperties}>
          <div className="sec-num">轴</div>
          <div className="sec-t">
            <h2>三条定位轴 · 判断一个职业的真实位置</h2>
            <p>大类只说明“干什么”。真正决定收入、稳定性和风险的是这三条轴上的坐标。</p>
          </div>
        </div>
        <div className="axes">
          {DATA.axes.map((axis) => (
            <div className="axis" key={axis.n}>
              <div className="an">
                {axis.n}
                <small>{axis.en}</small>
              </div>
              <div className="steps">
                {axis.s.map((step, index) => (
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

      <footer className="wrap foot">
        <span>职业地图不是答案，是坐标系。它帮你判断：现在的位置离目标差几步，以及那几步是靠考试、靠作品，还是靠客户。</span>
        <span>World Career Atlas · 2026</span>
      </footer>

      {selectedJob && selectedGroup && (
        <>
          <div className="scrim on" onClick={closeModal} />
          <div
            className="modal on"
            role="dialog"
            aria-modal="true"
            aria-label="职业详情"
            aria-hidden="false"
            ref={modalRef}
            style={{ '--gc': selectedGroup.c } as CSSProperties}
          >
            <div className="dw-head">
              <div className="dw-top">
                <span className="dw-cat">
                  {ROMAN[selectedJob._g]} · {selectedGroup.name}
                </span>
                <button className="dw-close" type="button" aria-label="关闭" onClick={closeModal} ref={closeRef}>
                  ✕
                </button>
              </div>
              <h3>{selectedJob.n}</h3>
              <div className="dw-en">{selectedJob.a}</div>
              <div className="dw-badges">
                <span className={`ai-b ai-${selectedJob.ai}`}>AI 影响：{selectedJob.ai}</span>
                <span className="sk2">{selectedJob.s[0]}</span>
                <span className="sk2">{selectedJob.s[1]}</span>
              </div>
            </div>
            <div className="dw-body" ref={modalBodyRef}>
              <div className="blk">
                <h4>一句话定义</h4>
                <p>{selectedJob.d}</p>
              </div>
              <div className="blk">
                <h4>主要做什么</h4>
                <ul>
                  {selectedJob.t.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
              </div>
              <div className="blk">
                <h4>核心能力</h4>
                <div className="chips">
                  {selectedJob.s.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </div>
              <div className="blk">
                <h4>入行路径</h4>
                <p>{selectedJob.p}</p>
              </div>
              <div className="blk">
                <h4>收入与形态</h4>
                <p>{selectedJob.y}</p>
              </div>
              <div className="blk">
                <h4>AI 之后</h4>
                <div className="ainote" dangerouslySetInnerHTML={{ __html: AI_NOTE[selectedJob.ai] }} />
              </div>
              <div className="blk">
                <h4>风险与趋势</h4>
                <p>{selectedJob.r}</p>
              </div>
              <div className="blk">
                <h4>相邻职业（可迁移方向）</h4>
                <div className="chips">
                  {selectedJob.rel.map((related) => (
                    <button
                      className="relbtn"
                      type="button"
                      key={related}
                      onClick={() => {
                        const target = ALL.find((item) => item.n === related);
                        if (target) openAt(target._idx);
                      }}
                    >
                      {related} →
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="dw-foot">
              <button type="button" onClick={() => openAt(selectedIdx! - 1)} disabled={selectedIdx === 0}>
                ‹ 上一个
              </button>
              <span className="pos">
                {selectedIdx! + 1} / {ALL.length}
              </span>
              <button
                type="button"
                onClick={() => openAt(selectedIdx! + 1)}
                disabled={selectedIdx === ALL.length - 1}
              >
                下一个 ›
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
