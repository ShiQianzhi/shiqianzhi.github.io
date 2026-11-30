export function ArticlesPage() {
  return (
    <>
      <header className="articles-hero">
        <div className="wrap">
          <div className="kicker">
            <i />
            ARTICLES · 文章专栏
          </div>
          <h1>文章专栏</h1>
          <p className="lede">
            围绕编程语言、系统原理与工程实践的长文。不追热点，尽量把一件事的来龙去脉、设计取舍和底层机制讲清楚。
          </p>
        </div>
      </header>

      <main className="articles-wrap">
        <div className="list-head">
          <div className="sec-label">全部文章</div>
          <p>目前 1 篇 · 新文章会陆续加入</p>
        </div>

        <div className="article-grid">
          <a className="article-card" href="go-design-and-implementation.html">
            <div className="ac-top">
              <span>2026-11-26</span>
              <span className="tag">深度长文</span>
            </div>
            <h2>Go 语言设计与实现</h2>
            <div className="ac-sub">Go Internals · 从编译到运行时</div>
            <p>
              从编译流水线、GMP 调度、可增长栈、内存分配、三色标记 GC，到 map、接口、channel 与 defer
              的底层结构，用 12 张图解讲清一个 Go 程序究竟是怎样跑起来的。
            </p>
            <div className="ac-tags">
              <span>编译器</span>
              <span>调度器</span>
              <span>内存分配</span>
              <span>垃圾回收</span>
              <span>运行时</span>
            </div>
            <div className="ac-foot">
              <span>12 张图解 · 系统原理</span>
              <span className="ac-go">
                开始阅读
                <svg viewBox="0 0 24 24">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </span>
            </div>
          </a>

          <div className="article-card placeholder">
            <div className="plus">+</div>
            <h2>更多文章正在整理</h2>
            <p>这个专栏会继续收录语言设计、运行时与工程实践方面的长文，新文章会出现在这里。</p>
          </div>
        </div>

        <p className="column-note">
          专栏按「一门语言为什么这样设计」来组织，而不是按 API 用法罗列。如果你更想看按目录整理的笔记，可以前往{' '}
          <a href="../blog/index.html" style={{ color: '#d9b25a', textDecoration: 'none' }}>
            逐梦笔记
          </a>
          。
        </p>
      </main>

      <footer className="site-foot">
        <div className="wrap">
          <span>© 2026 shiqianzhi · 文章专栏</span>
          <span>
            <a href="../index.html">返回首页</a> · <a href="../blog/index.html">逐梦笔记</a>
          </span>
        </div>
      </footer>
    </>
  );
}
