import worldJson from './world.json';
import aiJson from './ai.json';
import csJson from './cs.json';

export type AtlasField = { n: string; i: string[] };
export type AtlasDomain = {
  id: string;
  num: string;
  c: string;
  name: string;
  en: string;
  tag: string;
  fields: AtlasField[];
  fifth?: boolean;
};
export type AtlasCross = { n: string; d: string };
export type AtlasAxis = { n: string; en: string; steps: string[] };
export type AtlasFinder = {
  label: string;
  hint: string;
  keys: string[];
  target: 'domains' | 'meta' | 'cross';
  explainHtml: string;
};

export type AtlasConfig = {
  key: 'world' | 'ai' | 'cs';
  kicker: string;
  title: string;
  subtitle: string;
  ledeHtml: string;
  statsLabels: [string, string, string, string];
  searchPlaceholder: string;
  meta: { label: string; title: string; desc: string; caption: string; chips: string[] };
  domains: { label: string; title: string; desc: string; items: AtlasDomain[] };
  cross: {
    label: string;
    title: string;
    desc: string;
    caption1: string;
    caption2: string;
    fields: AtlasField[];
    items: AtlasCross[];
  };
  axes: { label: string; title: string; desc: string; items: AtlasAxis[] };
  finder: { label: string; title: string; desc: string; items: AtlasFinder[] };
  footer: string;
  footerTag: string;
};

type WorldData = { META: string[]; DOMAINS: AtlasDomain[]; CROSS: AtlasCross[] };
type AiData = { META: string[]; DOMAINS: AtlasDomain[]; CROSS_FIELDS: AtlasField[]; CROSS: AtlasCross[] };
type CsData = AiData;

const world = worldJson as WorldData;
const ai = aiJson as AiData;
const cs = csJson as CsData;

const worldCross = world.DOMAINS.find((d) => d.id === 'F');
const worldDomains = world.DOMAINS.filter((d) => d.id !== 'F');

export const worldAtlas: AtlasConfig = {
  key: 'world',
  kicker: 'World Knowledge Atlas · 总图谱',
  title: '世界知识体系',
  subtitle: '一张从「怎么认识」到「认识什么」的结构地图',
  ledeHtml:
    '人类的知识不是一堆平铺的科目，而是<em>分层</em>的：底层是「你凭什么说这是真的」，中层是按对象划分的五大知识域，外层是域与域撞在一起才长出来的新学科。看懂这张图，你就知道一个问题该去哪儿找答案、自己正缺哪一层。',
  statsLabels: ['顶层知识域', '一级学科', '细分分支', '交叉集群与接口'],
  searchPlaceholder: '搜一个概念：熵、博弈论、因果推断、拓扑…',
  meta: {
    label: '第 0 层',
    title: '元认知层 · 我们如何知道',
    desc: '不研究「世界是什么」，而研究「凭什么认为我们知道」。这一层错了，上面所有结论都不可靠。',
    caption: '知识的生产与校验工具',
    chips: world.META,
  },
  domains: {
    label: '第 1 层',
    title: '五大知识域 · 按「研究对象」分工',
    desc: '形式科学给工具，自然科学给世界图景，工程技术给可用的东西，社会科学给人间秩序，人文给意义。点击卡片可折叠。',
    items: worldDomains,
  },
  cross: {
    label: '第 2 层',
    title: '交叉与前沿 · 真正的活水',
    desc: '绝大多数新知识不诞生在学科内部，而诞生在两门学科的交界处。这里列的是当下最活跃的接口。',
    caption1: '交叉集群 · 由第 1 层两门以上学科共同供养',
    caption2: '典型接口 · 一个交叉点通常是「一门给机制 + 一门给约束」',
    fields: worldCross?.fields ?? [],
    items: world.CROSS,
  },
  axes: {
    label: '贯穿轴',
    title: '三条纵向坐标 · 给任何知识定位',
    desc: '横向分域只解决「属于谁」，这三条轴解决「在哪一层、问到哪一步」。',
    items: [
      {
        n: '尺度轴',
        en: 'SCALE',
        steps: ['量子 / 基本粒子', '原子分子', '细胞', '个体', '群体与社会', '行星系统', '星系与宇宙'],
      },
      {
        n: '问题轴',
        en: 'QUESTION',
        steps: ['是什么（描述）', '为什么（解释）', '会怎样（预测）', '怎么做（设计）', '该不该（规范）', '如何共处（治理）'],
      },
      {
        n: '能力轴',
        en: 'MASTERY',
        steps: ['知道（事实）', '理解（机制）', '运用（解题）', '迁移（跨域）', '创造（新知识）', '判断（取舍）'],
      },
    ],
  },
  finder: {
    label: '用法',
    title: '给我一个问题，它该进哪个域',
    desc: '选一个问题类型，图上对应的知识域会亮起来——这是把这张图当索引用的最快方式。',
    items: [
      {
        label: '求真 · 它到底怎么运作？',
        hint: '数学、逻辑、物理、化学、生命、地球、宇宙',
        keys: ['A', 'B'],
        target: 'domains',
        explainHtml:
          '<strong>先求真。</strong>这类问题要先落到形式科学求「模型是否自洽」，再落到自然科学求「与观测是否一致」。缺了前者会说不清，缺了后者会想当然。',
      },
      {
        label: '求用 · 怎么把它做出来？',
        hint: '材料、能源、信息、机械、医学、农业、软件',
        keys: ['C'],
        target: 'domains',
        explainHtml:
          '<strong>求用看约束。</strong>工程与医学的答案不在原理里，而在良率、成本、安全与可维护性里。同一个原理，工艺不同结论完全不同。',
      },
      {
        label: '求共处 · 人和制度怎么运转？',
        hint: '经济、政治、法律、社会、心理、管理、传播',
        keys: ['D'],
        target: 'domains',
        explainHtml:
          '<strong>求共处看激励。</strong>社会科学的核心不是道德判断，而是「规则改变了谁的收益」。先问参与者的激励结构，再谈应然。',
      },
      {
        label: '求义 · 意义、价值与美',
        hint: '哲学、历史、语言文学、艺术、宗教、伦理',
        keys: ['E'],
        target: 'domains',
        explainHtml:
          '<strong>求义看解释。</strong>人文学科给的是可被反复解释的意义，不是可被一次验证的结论。要看它在文本、语境与历史里是否自洽。',
      },
      {
        label: '求变 · 没人单独能解的新问题',
        hint: '认知科学、AI 治理、气候、全球健康、复杂系统',
        keys: ['F'],
        target: 'cross',
        explainHtml:
          '<strong>求变要拼图。</strong>没有人单独解得了的问题，答案通常在两门学科的交界处：一门给你机制，一门给你约束。',
      },
      {
        label: '求知 · 我凭什么相信？',
        hint: '实验设计、因果推断、证据评估、知识论',
        keys: ['M'],
        target: 'meta',
        explainHtml:
          '<strong>求知先怀疑方法。</strong>回到第 0 层：这个结论是靠观察、靠推演，还是靠叙事？样本多大？有没有反例？因果还是相关？',
      },
    ],
  },
  footer: '一张地图不能代替走路。它的用处是：让你在迷路时知道自己在哪一层、漏了哪一块，以及该向谁借工具。',
  footerTag: 'World Knowledge Atlas · 2026',
};

export const aiAtlas: AtlasConfig = {
  key: 'ai',
  kicker: 'AI Knowledge Atlas · 领域图谱',
  title: '人工智能知识体系',
  subtitle: '一张从数学基础到系统落地的能力地图',
  ledeHtml:
    'AI 不是一堆模型的清单，而是一条<em>有依赖关系</em>的链路：底层是数学与优化，中层是机器学习、深度学习与生成模型，外层是强化学习、系统、Agent 与治理。看懂这张图，你就知道一个效果问题该补哪一层，而不是只会上新模型。',
  statsLabels: ['核心领域', '学科方向', '主题与分支', '交叉集群与接口'],
  searchPlaceholder: '搜一个概念：注意力、扩散、RLHF、RAG、量化…',
  meta: {
    label: '第 0 层',
    title: '问题层 · 先定义要解决什么',
    desc: 'AI 的大多数失败不是「模型不够强」，而是任务、数据与评测没定义清楚。这一层决定你后面所有工作的方向。',
    caption: '从问题到结论的检查清单',
    chips: ai.META,
  },
  domains: {
    label: '第 1 层',
    title: '六大核心领域 · 按「能力从哪来」分工',
    desc: '数学给语言，学习给规律，网络给表示，生成给内容，强化给行动，系统给可用性。点击卡片可折叠。',
    items: ai.DOMAINS,
  },
  cross: {
    label: '第 2 层',
    title: '交叉与前沿 · 真正的增长点',
    desc: 'AI 的新进展很少只来自模型内部，更多发生在模型与科学、硬件、交互和治理的交界处。',
    caption1: '交叉集群 · 由核心领域与外部学科共同供养',
    caption2: '典型接口 · 一个交叉点通常是「AI 给能力 + 领域给约束」',
    fields: ai.CROSS_FIELDS,
    items: ai.CROSS,
  },
  axes: {
    label: '贯穿轴',
    title: '三条纵向坐标 · 给任何 AI 知识定位',
    desc: '领域只解决「属于谁」，这三条轴解决「在哪一层、做到哪一步、风险在哪」。',
    items: [
      {
        n: '能力轴',
        en: 'CAPABILITY',
        steps: ['感知（输入）', '表示（编码）', '理解（语义）', '推理（推断）', '生成（创作）', '规划（分解）', '行动（执行）'],
      },
      {
        n: '工程轴',
        en: 'PIPELINE',
        steps: ['数据（采集/标注）', '预训练', '后训练', '评测', '推理部署', '监控与迭代'],
      },
      {
        n: '治理轴',
        en: 'GOVERNANCE',
        steps: ['能力评估', '风险识别', '对齐', '红队测试', '合规', '审计与追溯'],
      },
    ],
  },
  finder: {
    label: '用法',
    title: '给我一个问题，它该进哪个域',
    desc: '选一个症状，图上对应的知识域会亮起来——这是把这张图当排错索引用的最快方式。',
    items: [
      {
        label: '效果不好 · loss 降不下去？',
        hint: '数据、优化、架构、训练稳定性',
        keys: ['B', 'C'],
        target: 'domains',
        explainHtml:
          '<strong>先回到数据与优化。</strong>loss 不降很少是「模型不够大」：先检查标签与分布，再看学习率、归一化、初始化和数值稳定性，最后才怀疑架构。',
      },
      {
        label: '模型胡说 · 答非所问？',
        hint: '检索、解码、对齐、评测',
        keys: ['D', 'F'],
        target: 'domains',
        explainHtml:
          '<strong>幻觉是系统工程。</strong>检索是否覆盖、上下文是否被截断、解码是否过于自由、后训练是否对齐、评测是否只看表面，都会让模型「一本正经地胡说」。',
      },
      {
        label: '推理太慢 · 成本太高？',
        hint: '量化、蒸馏、批处理、KV Cache',
        keys: ['F'],
        target: 'domains',
        explainHtml:
          '<strong>延迟与成本是系统问题。</strong>先看 KV Cache、批处理与并行，再看量化、蒸馏与投机解码；模型换小之前，先把推理链路榨干。',
      },
      {
        label: '怎么让模型会用工具？',
        hint: 'Agent、工具调用、规划、评测',
        keys: ['D', 'E', 'F'],
        target: 'domains',
        explainHtml:
          '<strong>Agent = 模型 + 工具 + 规划 + 记忆 + 评测。</strong>会调用工具只是起点，真正难的是任务分解、失败恢复、权限边界与可观测性。',
      },
      {
        label: '安全合规 · 怎么防风险？',
        hint: '对齐、红队、隐私、法规',
        keys: ['X'],
        target: 'cross',
        explainHtml:
          '<strong>安全是横切面，不是最后一个模块。</strong>它同时落在数据、后训练、推理、评测与组织流程里：对齐、红队、隐私与合规必须一起设计。',
      },
      {
        label: '我该从哪里开始学？',
        hint: '问题定义、数学、机器学习、系统',
        keys: ['M'],
        target: 'meta',
        explainHtml:
          '<strong>先从问题与评测开始。</strong>能定义任务、构造数据、解释指标，比多看两个模型更有复利；数学与机器学习基础决定你能走多深，系统能力决定你能不能落地。',
      },
    ],
  },
  footer: '模型会过时，问题不会。这张图的用处是：在追新之前，知道自己在补哪一层、缺哪一块。',
  footerTag: 'AI Knowledge Atlas · 2026',
};

export const csAtlas: AtlasConfig = {
  key: 'cs',
  kicker: 'CS Knowledge Atlas · 学科图谱',
  title: '计算机科学与技术知识体系',
  subtitle: '一张从可计算性到大规模系统的分层地图',
  ledeHtml:
    '计算机科学不是「关于电脑的学问」，而是一门关于<em>可计算性与复杂性</em>的学问：底层问什么能被计算、代价是多少，中层用抽象把硬件变成操作系统、网络与语言，上层再用软件工程与数据智能把它变成可维护、可扩展的系统。看懂这张图，你就知道一个性能、稳定性或可维护性问题该补哪一层。',
  statsLabels: ['核心领域', '学科方向', '主题与分支', '交叉集群与接口'],
  searchPlaceholder: '搜一个概念：复杂度、虚拟内存、类型系统、共识、索引…',
  meta: {
    label: '第 0 层',
    title: '问题层 · 先问「什么可计算、什么算正确」',
    desc: 'CS 的大多数分歧不是「技术选型」，而是计算模型、资源约束与正确性标准没对齐。先定边界，再谈实现。',
    caption: '从问题到实现的检查清单',
    chips: cs.META,
  },
  domains: {
    label: '第 1 层',
    title: '六大核心领域 · 按「抽象层次」分工',
    desc: '理论给边界，硬件给算力，系统给抽象，网络给连接，软件工程给协作，数据与智能给决策。点击卡片可折叠。',
    items: cs.DOMAINS,
  },
  cross: {
    label: '第 2 层',
    title: '交叉与前沿 · 真正的新问题',
    desc: 'CS 的新增长很少只来自单一方向，更多发生在系统与智能、理论与工程、安全与数据的交界处。',
    caption1: '交叉集群 · 由核心领域与外部学科共同供养',
    caption2: '典型接口 · 一个交叉点通常是「CS 给基础设施 + 领域给约束」',
    fields: cs.CROSS_FIELDS,
    items: cs.CROSS,
  },
  axes: {
    label: '贯穿轴',
    title: '三条纵向坐标 · 给任何 CS 问题定位',
    desc: '领域只解决「属于谁」，这三条轴解决「在哪一层、做到哪一步、正确性如何保证」。',
    items: [
      {
        n: '抽象轴',
        en: 'ABSTRACTION',
        steps: [
          '物理器件',
          '门与微架构',
          '指令集与运行时',
          '操作系统与网络',
          '编程语言与编译',
          '算法与数据结构',
          '应用与交互',
        ],
      },
      {
        n: '工程轴',
        en: 'ENGINEERING',
        steps: [
          '需求与建模',
          '架构与接口',
          '实现',
          '测试与验证',
          '部署与运维',
          '观测与迭代',
          '治理与退役',
        ],
      },
      {
        n: '正确性轴',
        en: 'CORRECTNESS',
        steps: [
          '类型与契约',
          '单元与集成测试',
          '模糊测试',
          '形式化验证',
          '运行时防护',
          '安全审计',
          '长期演化',
        ],
      },
    ],
  },
  finder: {
    label: '用法',
    title: '给我一个症状，它该进哪个域',
    desc: '选一个症状，图上对应的知识域会亮起来——这是把这张图当排障索引用的最快方式。',
    items: [
      {
        label: '程序太慢 · 延迟高？',
        hint: '算法、体系结构、操作系统、数据',
        keys: ['A', 'B', 'C', 'F'],
        target: 'domains',
        explainHtml:
          '<strong>先测量，再优化。</strong>性能问题通常横跨四层：算法复杂度决定上界，体系结构与缓存决定常数，操作系统与调度决定抖动，数据布局与索引决定访存。先用剖析器找到真正的热点，再决定换算法、换结构还是换机器。',
      },
      {
        label: '偶发崩溃 · 线上不稳定？',
        hint: '内存、并发、网络、故障模型',
        keys: ['B', 'C', 'D'],
        target: 'domains',
        explainHtml:
          '<strong>偶发问题先建故障模型。</strong>内存越界、数据竞争、网络分区与超时重试都可能只在特定时序出现。先补齐可观测性与复现条件，再区分是硬件/内存、并发、网络还是分布式一致性。',
      },
      {
        label: '代码难改 · 需求老变？',
        hint: '接口、类型、测试、架构',
        keys: ['E', 'F'],
        target: 'domains',
        explainHtml:
          '<strong>可维护性是结构问题。</strong>接口是否稳定、类型是否表达约束、测试是否能快速反馈、数据模型是否随需求演化，决定了改一处会不会牵动全身。先把边界划清，再谈重构。',
      },
      {
        label: '数据存不下 · 查询变慢？',
        hint: '存储引擎、索引、分区、一致性',
        keys: ['C', 'F'],
        target: 'domains',
        explainHtml:
          '<strong>先看数据模型与访问模式。</strong>索引是否匹配查询、分区键是否倾斜、事务隔离是否过强、副本与一致性是否拖慢写入。存储问题很少靠「换一个数据库」解决。',
      },
      {
        label: '安全与正确 · 怎么保证？',
        hint: '威胁建模、验证、审计、隐私',
        keys: ['X'],
        target: 'cross',
        explainHtml:
          '<strong>安全是横切面，不是最后一个补丁。</strong>从威胁建模开始，把类型、测试、形式化验证、运行时防护与审计串成一条链；隐私与合规要在数据进入系统之前设计。',
      },
      {
        label: '我该从哪里开始学？',
        hint: '计算理论、算法、系统、工程',
        keys: ['M'],
        target: 'meta',
        explainHtml:
          '<strong>先建立三层直觉。</strong>算法与复杂度决定你能解决什么问题，操作系统与网络决定你能否把它跑起来，软件工程决定它能否被长期维护。数学与编程是地基，动手做完整系统是最快的复利。',
      },
    ],
  },
  footer: '技术会过时，计算的基本约束不会。这张图的用处是：在追新之前，知道自己在补哪一层、缺哪一块。',
  footerTag: 'CS Knowledge Atlas · 2026',
};
