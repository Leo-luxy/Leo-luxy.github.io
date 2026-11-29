import type { LocalizedText } from "@/context/LocaleContext";

export type ProjectCategory = "software" | "plugin" | "research";

export interface ProjectGalleryItem {
  src: string;
  title: LocalizedText;
  caption: LocalizedText;
}

export interface ProjectItem {
  slug: string;
  category: ProjectCategory;
  eyebrow: LocalizedText;
  title: string;
  subtitle: LocalizedText;
  summary: LocalizedText;
  overview: LocalizedText;
  period: string;
  version?: string;
  featured?: boolean;
  techStack: string[];
  coverImage: string;
  iconImage?: string;
  primaryCtaLabel: LocalizedText;
  primaryUrl: string;
  githubUrl: string;
  highlights: {
    title: LocalizedText;
    desc: LocalizedText;
  }[];
  architecture: LocalizedText[];
  metrics: {
    label: LocalizedText;
    value: string | LocalizedText;
  }[];
  gallery: ProjectGalleryItem[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: "floe",
    category: "software",
    eyebrow: {
      en: "OPEN SOURCE SOFTWARE · QUANT WORKBENCH",
      zh: "开源软件 · AI 量化工作台",
    },
    title: "Floe",
    subtitle: {
      en: "Cross-platform A-share screener & multi-dimensional AI decision workbench",
      zh: "跨平台 A 股量化选股与多维 AI 决策工作台",
    },
    summary: {
      en: "Aggregates Tushare, akshare, Eastmoney, and Sina data with TA-Lib indicators, trend backtesting, dual-mode Cloud/Ollama AI analysis, and FIFO portfolio planning in a native desktop app.",
      zh: "聚合 Tushare / akshare / 东财 / 新浪多源数据，集成 TA-Lib 指标与趋势回测，支持云端 API 与本地 Ollama 双模五维研判及 FIFO 持仓交易计划。",
    },
    overview: {
      en: "Floe turns fragmented market research—daily 5,000+ stock screening, adjusted K-line inspection, financial fundamentals, capital flows, margin trading, and research reports—into one disciplined three-step desktop workflow: Market Screener → Watchlist Pool → Strategy Backtest & Monitoring. Every data fetch enforces freshness and fingerprint verification, while a five-dimensional AI engine resolves conflicting signals alongside real FIFO cost-basis tracking.",
      zh: "Floe 将原本分散在十几个网页与研报中的分析动作——全市场 5000+ 标的扫描、前复权行情、财报质量、主力资金流、融资融券与机构研报——收敛为「市场选股 → 关注股票池 → 策略回测与监控」三步桌面闭环。系统对多源数据实施严格时效与指纹校验，并由五维 AI 引擎与两层冲突推理结合真实 FIFO 持仓成本生成可执行交易计划。",
    },
    period: "2026",
    version: "v2.1.0",
    featured: true,
    techStack: ["Python", "Desktop App", "TA-Lib", "Tushare / akshare", "DeepSeek / Ollama", "Homebrew"],
    coverImage: "/images/projects/floe/cover.webp",
    iconImage: "/images/projects/floe/icon.png",
    primaryCtaLabel: { en: "Visit website", zh: "访问官网" },
    primaryUrl: "https://myfloeapp.com",
    githubUrl: "https://github.com/Leo-luxy/Floe",
    metrics: [
      { label: { en: "Release", zh: "当前版本" }, value: "v2.1.0" },
      { label: { en: "Data Capabilities", zh: "统一数据能力" }, value: "35 Routes" },
      { label: { en: "AI Inference", zh: "大模型支持" }, value: "Cloud API+Ollama" },
      {
        label: { en: "Compatible OS", zh: "兼容版本" },
        value: { en: "Windows / macOS / Linux", zh: "Windows、macOS、Linux" },
      },
    ],
    highlights: [
      {
        title: { en: "Three-Step Quantitative Loop", zh: "三步主线量化闭环" },
        desc: {
          en: "Freeze single-trading-day screening snapshots, sync real-time backtest badges in the watchlist pool, and verify MA/trend exit discipline with 3-day cooldown.",
          zh: "选股整批冻结唯一交易日快照，关注池实时同步回测徽章，回测模块内置对称入离场与冷却期纪律验证。",
        },
      },
      {
        title: { en: "5D AI Cross-Verification", zh: "五维研判与冲突推理" },
        desc: {
          en: "Combines technicals, fundamentals, capital flow, sentiment, and macro/sector context through a two-tier conflict resolution layer using Cloud APIs or local Ollama.",
          zh: "围绕技术面、基本面、资金流、情绪与板块共振进行五维评估，并通过两层冲突决策输出情景化应对方案。",
        },
      },
      {
        title: { en: "Unified Data Hub & FIFO Ledger", zh: "统一数据中心与 FIFO 账本" },
        desc: {
          en: "35 routed capabilities across multiple financial sources with root-certificate hardening and FIFO position ledger integration.",
          zh: "内置 35 项能力级多源路由与时效校验，并联动先进先出（FIFO）真实持仓账本管理仓位与盈亏。",
        },
      },
    ],
    architecture: [
      {
        en: "Data Hub routes 35 market capabilities across Tushare, akshare, Eastmoney, and Sina with snapshot isolation.",
        zh: "Data Hub 聚合 35 项市场数据能力，支持能力级多源降级与快照参数指纹隔离。",
      },
      {
        en: "Global single-task mutex lock prevents concurrent conflicting backtest or screening jobs across frontend and backend.",
        zh: "前后端全局单任务互斥保护机制，避免并发选股或回测产生脏状态。",
      },
      {
        en: "Packaged as standalone cross-platform desktop installers alongside Homebrew Tap and npm distribution.",
        zh: "提供跨平台独立桌面安装包，并同步维护官方 Homebrew Tap 与 npm 快捷启动通道。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/floe/01-market-screener.webp",
        title: { en: "01 · Market Screener", zh: "01 · 全市场选股扫描" },
        caption: {
          en: "Full A-share daily screening with frozen trading-day snapshot isolation.",
          zh: "Tushare 全市场扫描与整批唯一交易日快照隔离视图。",
        },
      },
      {
        src: "/images/projects/floe/02-watchlist-pool.webp",
        title: { en: "02 · Watchlist Pool", zh: "02 · 核心关注股票池" },
        caption: {
          en: "Watchlist management synchronized with live backtest signal badges and one-click research.",
          zh: "实时同步回测信号徽章的自选池，支持一键跳转图表与研判。",
        },
      },
      {
        src: "/images/projects/floe/03-strategy-backtest.webp",
        title: { en: "03 · Strategy Backtest", zh: "03 · 策略回测与监控" },
        caption: {
          en: "Symmetric entry/exit evaluation with reproducible parameter fingerprints.",
          zh: "内置参数指纹校验与对称入离场纪律的趋势回测控制台。",
        },
      },
      {
        src: "/images/projects/floe/04-ai-research-hub.webp",
        title: { en: "04 · AI Research Hub", zh: "04 · 五维 AI 研判中心" },
        caption: {
          en: "Multi-dimensional LLM cross-verification and scenario trading plans.",
          zh: "五维交叉核验与双层冲突决策生成的结构化研判报告。",
        },
      },
      {
        src: "/images/projects/floe/05-trading-ledger-fifo.webp",
        title: { en: "05 · FIFO Trading Ledger", zh: "05 · FIFO 持仓记账本" },
        caption: {
          en: "Real cost-basis tracking linked directly with AI position recommendations.",
          zh: "联动 AI 交易计划的先进先出（FIFO）真实持仓与收益记录。",
        },
      },
      {
        src: "/images/projects/floe/06-dark-en-workbench.webp",
        title: { en: "06 · Dark Mode & Bilingual UI", zh: "06 · 深色模式与英文工作台" },
        caption: {
          en: "Full dark-mode desktop interface with seamless English / Chinese switching.",
          zh: "完整深色界面与中英双语切换支持。",
        },
      },
      {
        src: "/images/projects/floe/07-kline-chart.webp",
        title: { en: "07 · Interactive K-Line & Signals", zh: "07 · 回测 K 线与买卖信号" },
        caption: {
          en: "High-precision K-line overlay displaying entry, exit, and technical indicator curves.",
          zh: "高精度 K 线图叠加策略买卖点标记与技术指标曲线。",
        },
      },
    ],
  },
  {
    slug: "agy-quota-monitor",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · TELEMETRY & QUOTA",
      zh: "插件工具 · 会话遥测与额度监控",
    },
    title: "Quota Monitor",
    subtitle: {
      en: "Real-time conversation telemetry, model quota dashboard & Colab GPU card for Antigravity 2.0",
      zh: "Google Antigravity 2.0 实时会话遥测、模型额度与 Colab GPU 监控插件",
    },
    summary: {
      en: "Tracks active context occupancy, prefix cache hit rate, millisecond token speed (t/s), 15-day token trends, monthly activity heatmaps, and Google Colab Compute Units with zero npm dependencies.",
      zh: "实时追踪上下文占用率、前缀缓存命中率、毫秒级输出速度（t/s）、15 日用量趋势、月度活跃热力图及 Google Colab 算力卡片，零 npm 依赖开箱即用。",
    },
    overview: {
      en: "Built for the Google Antigravity 2.0 Auxiliary Pane, Quota Monitor provides immediate visibility into agent execution cost and model capacity without disrupting workflows. Non-intrusive lifecycle hooks measure end-to-end generation speed, while local transcript LRU caching powers a live telemetry card, 5-hour/weekly quota rings, and optional google-colab-cli GPU monitoring.",
      zh: "专为 Google Antigravity 2.0 辅助侧边栏设计，无需安装任何第三方 npm 包即可在 Node.js 环境下直接运行。插件通过非侵入式生命周期钩子统计端到端输出速度，结合本地日志增量缓存实时呈现上下文窗口占用、模型分组剩余额度倒计时及 Google Colab 计算单元消耗。",
    },
    period: "2026",
    featured: true,
    techStack: ["JavaScript", "Node.js", "Antigravity Sidecar", "Lifecycle Hooks", "Colab CLI"],
    coverImage: "/images/projects/agy-quota-monitor/cover.webp",
    iconImage: "/images/projects/agy-quota-monitor/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-quota-monitor",
    githubUrl: "https://github.com/Leo-luxy/agy-quota-monitor",
    metrics: [
      { label: { en: "Runtime Deps", zh: "第三方依赖" }, value: "Zero npm" },
      { label: { en: "Sync Cadence", zh: "增量同步" }, value: "2s LRU" },
      { label: { en: "Context Alert", zh: "上下文预警" }, value: "≥ 75%" },
      { label: { en: "Privacy", zh: "隐私策略" }, value: "100% Local" },
    ],
    highlights: [
      {
        title: { en: "Real-Time Conversation Telemetry", zh: "实时会话与混合调度遥测" },
        desc: {
          en: "Detects hybrid planner/executor model dispatches, active context occupancy with ≥75% /compact alerts, and prefix cache hit rates.",
          zh: "自动识别 Plan/Execute 混合模型调度、计算上下文占用率（≥75% 提醒压缩）并展示前缀缓存命中率。",
        },
      },
      {
        title: { en: "15-Day Trends & Monthly Heatmap", zh: "15 日趋势与月度活跃热力图" },
        desc: {
          en: "Expands into stacked token I/O bars, smooth spline charts, GitHub-style activity heatmaps, and per-step telemetry tables.",
          zh: "支持展开查看累计输入/输出比、缓存节省量、15 日堆叠柱状趋势、月度活跃热力图与逐步骤明细表。",
        },
      },
      {
        title: { en: "Colab GPU & Model Quota Rings", zh: "模型配额环与 Colab GPU 监控" },
        desc: {
          en: "Queries local Language Server quotas for 5-hour and weekly rolling resets, plus optional live Colab Compute Units & burn rate.",
          zh: "读取本地语言服务配额与重置倒计时，并可选接入 google-colab-cli 展示剩余计算单元（CU）与活跃 GPU 状态。",
        },
      },
    ],
    architecture: [
      {
        en: "Zero-dependency Node.js sidecar reading exclusively from local Antigravity Language Server and transcript logs.",
        zh: "纯本地 Node.js Sidecar，仅读取本地 Antigravity 语言服务与会话转录日志，零外部上报。",
      },
      {
        en: "Fail-silent PreInvocation / PostInvocation / Stop timing hooks guarantee zero impact on agent tool execution.",
        zh: "静默容错的生命周期计时钩子，绝不阻塞或中断智能体工具调用。",
      },
      {
        en: "Email masking built into the UI by default with click-to-toggle reveal.",
        zh: "账号邮箱默认脱敏显示，兼顾日常使用与截图分享安全。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-quota-monitor/overview-light.png",
        title: { en: "Light Mode · Overview, Quotas & Colab GPU", zh: "浅色模式 · 总览、配额与 Colab 算力" },
        caption: {
          en: "Compact telemetry card with rolling model quota rings and live Google Colab Compute Units.",
          zh: "展示实时上下文占用、模型配额环及 Google Colab 云端算力卡片的总览视图。",
        },
      },
      {
        src: "/images/projects/agy-quota-monitor/telemetry-dark.png",
        title: { en: "Dark Mode · Expanded Analytics", zh: "深色模式 · 展开统计面板" },
        caption: {
          en: "Expanded view featuring 15-day token trend chart, monthly activity heatmap, and step breakdown.",
          zh: "展开后的 15 日 Token 趋势图、月度活跃热力图与逐步骤耗材明细。",
        },
      },
      {
        src: "/images/projects/agy-quota-monitor/models-detail-light.png",
        title: { en: "Per-Model Quotas & Thinking Tiers", zh: "分模型额度与思考档位明细" },
        caption: {
          en: "Toggleable per-model cards grouped across Gemini 4, Gemini 3.8 Flash, and Claude 5.5 thinking levels.",
          zh: "按模型与思考档位细分的额度卡片，覆盖 Gemini 4、Gemini 3.8 Flash 与 Claude 5.5 系列。",
        },
      },
    ],
  },
  {
    slug: "agy-better-sidebar",
    category: "plugin",
    eyebrow: {
      en: "PLUGIN TOOL · WORKSPACE EXPLORER",
      zh: "插件工具 · 工作区文件与预览工作台",
    },
    title: "Better Sidebar",
    subtitle: {
      en: "Workspace file tree, Git status & multi-format live preview/editor for Antigravity 2.0",
      zh: "支持 Git 状态与多格式实时预览/编辑的 Antigravity 2.0 侧边栏工作台",
    },
    summary: {
      en: "Brings a persistent workspace tree, live Git status badges, 4 split layouts, and offline previews for code, Markdown/KaTeX/SVG, HTML, CSV, 16/32-bit scientific images, PDF, and Office files.",
      zh: "为辅助侧边栏提供持久化文件树、UTF-8 Git 状态标记、4 种可调分栏布局，以及代码编辑、Markdown/KaTeX/SVG、HTML、CSV、科研图像（TIFF/HDR/RAW）、PDF 与 Office 文档的原生级实时预览。",
    },
    overview: {
      en: "Better Sidebar transforms the Antigravity 2.0 Auxiliary Pane into a full multi-format workspace explorer. Users can browse directories, inspect live Git diffs, reference files into chat prompts with one click (@relative/path), edit code or Markdown inline, and render complex scientific or office formats locally without leaving the conversation.",
      zh: "Better Sidebar 将 Antigravity 2.0 辅助侧边栏升级为全能工作区浏览与预览工作台。支持目录树记忆、实时 Git 变更标识、一键复制 @relative/path 路径用于对话引用，并实现从纯文本、富公式 Markdown 到高动态科研影像及 Office 文档的本地即时预览。",
    },
    period: "2026",
    featured: true,
    techStack: ["JavaScript", "Node.js", "marked + KaTeX", "DOMPurify", "PyMuPDF", "Shadow DOM"],
    coverImage: "/images/projects/agy-better-sidebar/cover.webp",
    iconImage: "/images/projects/agy-better-sidebar/logo.svg",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/agy-better-sidebar",
    githubUrl: "https://github.com/Leo-luxy/agy-better-sidebar",
    metrics: [
      { label: { en: "Layouts", zh: "自适应布局" }, value: "4 Modes" },
      { label: { en: "Formats", zh: "支持格式" }, value: "10+ Types" },
      { label: { en: "Math & Diagrams", zh: "公式与图表" }, value: "KaTeX + SVG" },
      { label: { en: "Security", zh: "安全防护" }, value: "Sandbox Guard" },
    ],
    highlights: [
      {
        title: { en: "4 Adaptive Split Layouts & Git Sync", zh: "4 种分栏布局与 Git 实时状态" },
        desc: {
          en: "Switch between vertical split, horizontal split, tree-only, or preview-only with draggable dividers and full UTF-8 Git status markers.",
          zh: "支持上下分栏、左右分栏、纯文件树与纯预览四种模式，无缝集成 M/A/U/D 等 UTF-8 Git 变更高亮。",
        },
      },
      {
        title: { en: "Offline Markdown, Math & SVG Sandbox", zh: "离线 Markdown、公式与 SVG 隔离" },
        desc: {
          en: "Bundles marked, DOMPurify, and KaTeX (with mhchem) offline, rendering inline/fenced SVGs inside isolated Shadow DOM lightboxes.",
          zh: "内置离线 marked、DOMPurify 与 KaTeX（含化学式扩展），SVG 图形置于 Shadow DOM 隔离渲染并支持灯箱缩放。",
        },
      },
      {
        title: { en: "Scientific Imaging, PDF & Office Support", zh: "科研图像、PDF 与 Office 解析" },
        desc: {
          en: "Optional Python bridge transcodes 16/32-bit TIFF, EXR/HDR, PSD, camera RAW, paginated PDFs via PyMuPDF, and .docx/.xlsx/.pptx previews.",
          zh: "可选 Python 后端桥接 16/32 位 TIFF、HDR/EXR、PSD、相机 RAW、PyMuPDF 高清分页 PDF 及 Office 文档大纲预览。",
        },
      },
    ],
    architecture: [
      {
        en: "Every read/write endpoint canonicalizes real paths via realpathSync and blocks traversal outside registered workspace roots or sensitive directories.",
        zh: "所有读写与媒体接口均通过 realpathSync 校验真实路径，严格拦截越权目录遍历与敏感密钥目录访问。",
      },
      {
        en: "Offline-bundled frontend assets ensure Markdown and LaTeX math render reliably with zero external CDN dependencies.",
        zh: "前端渲染依赖全量本地打包，断网环境下依然可完整渲染数学公式与表格。",
      },
      {
        en: "One-click @relative/path copy streamlines referencing workspace files directly inside AI prompts.",
        zh: "内置一键复制 @relative/path，无缝衔接 AI 对话上下文引用。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/agy-better-sidebar/preview-split-dark.png",
        title: { en: "Dark Mode · Horizontal Split & Inline Editor", zh: "深色模式 · 横向分栏与行内编辑" },
        caption: {
          en: "Workspace tree with Git status indicators paired with line-numbered code editing.",
          zh: "集成 Git 状态指示器的文件树与带行号的实时源码编辑视图。",
        },
      },
      {
        src: "/images/projects/agy-better-sidebar/preview-markdown-light.png",
        title: { en: "Light Mode · Markdown & Math Preview", zh: "浅色模式 · Markdown 与公式渲染" },
        caption: {
          en: "Vertical split rendering offline Markdown tables, KaTeX equations, and code blocks.",
          zh: "纵向分栏模式下流畅渲染离线 Markdown 表格、KaTeX 公式与代码块。",
        },
      },
    ],
  },
  {
    slug: "poster-palette",
    category: "research",
    eyebrow: {
      en: "ACADEMIC RESEARCH · EMPIRICAL DATA STUDY",
      zh: "学术研究 · 电影海报配色实证研究",
    },
    title: "Poster Palette",
    subtitle: {
      en: "Genre structure, temporal evolution, regional divergence, and rating utility across 19,694 movie posters (1950–2025)",
      zh: "电影海报配色的类型结构、时间演变、地区差异与口碑效用实证研究（1950–2025）",
    },
    summary: {
      en: "An empirical study of 19,700 TMDB films and 19,694 original-language posters demonstrating that poster color acts as a genre-routing signal rather than a quality predictor.",
      zh: "基于 TMDB 1950—2025 年 19,700 部电影与 19,694 张原语言海报，从类型结构、时间演变、地区空间与口碑效用四个维度实证揭示——海报配色是帮观众快速识别题材的「分类路由信号」，而非反映影片好坏的「质量信号」。",
    },
    overview: {
      en: "To avoid popularity and era sampling bias, this study constructs an anti-bias baseline taking the top 2.6% most-voted films per year (1950–2025) and replaces posters with original-language editions. Combining HSV/LAB color-space extraction, unsupervised palette clustering, multi-label genre comparisons, and decade/country statistical tests, the pipeline reproduces every figure, regression table, and validation report end-to-end.",
      zh: "为克服热门偏差与年代稀疏性，研究构建了每年按票数取前 2.6% 的抗偏误动态分位基线（1950—2025），并全量替换为原语言版海报。结合 HSV/LAB 色彩特征提取、无监督色型聚类、九大类型多标签统计与跨国空间比较，构建了全流程可一键核验与复现的实证研究流水线。",
    },
    period: "2026",
    featured: true,
    techStack: ["Python", "Pandas / SciPy", "HSV & LAB Color", "Unsupervised Clustering", "Matplotlib / Seaborn"],
    coverImage: "/images/projects/poster-palette/cover.webp",
    primaryCtaLabel: { en: "View repository", zh: "查看仓库" },
    primaryUrl: "https://github.com/Leo-luxy/poster-palette",
    githubUrl: "https://github.com/Leo-luxy/poster-palette",
    metrics: [
      { label: { en: "Films Analyzed", zh: "样本电影数" }, value: "19,700" },
      { label: { en: "Original Posters", zh: "原语言海报" }, value: "19,694" },
      { label: { en: "Time Span", zh: "时间跨度" }, value: "1950–2025" },
      { label: { en: "Color Features", zh: "色彩维度" }, value: "25 Cols" },
    ],
    highlights: [
      {
        title: { en: "Genre Classification Routing Signal", zh: "明度与色相区分题材类型" },
        desc: {
          en: "Value (brightness) and hue distributions cleanly separate genres—e.g. horror/thriller darkness vs. animation/family saturation—confirmed via unsupervised color clustering.",
          zh: "亮度（Value）与色相分布显著区分不同题材（如恐怖悬疑的低明度与动画家庭的高饱和），并在无监督色型聚类中得到一致印证。",
        },
      },
      {
        title: { en: "75-Year Temporal Shift (1950–2025)", zh: "1950—2025 七十五年时间演变" },
        desc: {
          en: "Tracks five-year rolling trends from mid-century painted palettes to modern digital teal-and-orange grading and higher contrast ratios.",
          zh: "量化追踪从早期手绘海报到现代数字调色（如青橙对比与高反差趋势）的五年滚动演化轨迹。",
        },
      },
      {
        title: { en: "Cross-Regional & Rating Utility Tests", zh: "跨国空间差异与口碑效用检验" },
        desc: {
          en: "Documents distinct regional palettes (e.g., French and Italian cinema warmth/brightness) and shows negligible correlation with audience ratings across 19,592 valid scores.",
          zh: "揭示法、意、日、美等地区海报配色的显著空间分化，并在 19,592 部有效评分样本上验证色彩特征与评分口碑几无直接相关性。",
        },
      },
    ],
    architecture: [
      {
        en: "Read-only v2 public data baseline protected by pre-commit and CI integrity checks.",
        zh: "v2 公共数据基线（movies.csv 与 25 列 color_features.csv）受 pre-commit 与 CI 一致性校验保护。",
      },
      {
        en: "Modular validation scripts (b99_validate.py, c99_validate.py, d99_validate.py) allow offline one-command reproduction without API keys.",
        zh: "分模块验证脚本支持完全离线、无需 API Key 的一键复现与跨模块一致性核验。",
      },
      {
        en: "Delivers publication-ready figures, structured data dictionary, and synthesized empirical reports.",
        zh: "输出统一排版规范的出版级实证图表、完整数据字典及结构化研究报告。",
      },
    ],
    gallery: [
      {
        src: "/images/projects/poster-palette/fig-q1-palettes.png",
        title: { en: "Fig 1 · Genre Representative Palettes", zh: "图 1 · 九大电影类型代表性色板" },
        caption: {
          en: "Dominant palette signatures extracted across nine major film genres.",
          zh: "跨九大核心电影类型提取的代表性主色调色板特征。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q1-hue.png",
        title: { en: "Fig 2 · Hue & Brightness Distribution by Genre", zh: "图 2 · 各类型色相与明度分布对比" },
        caption: {
          en: "Multi-label genre comparison highlighting brightness as the primary structural separator.",
          zh: "多标签类型对比分析，揭示明度作为核心分类维度的统计显著性。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q1-cluster.png",
        title: { en: "Fig 3 · Unsupervised Palette Clustering", zh: "图 3 · 无监督色型聚类分布" },
        caption: {
          en: "Cluster composition mapping latent color archetypes onto movie genres.",
          zh: "无监督色型聚类簇在各电影题材中的结构映射关系。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q2-trend.png",
        title: { en: "Fig 4 · Temporal Color Evolution (1950–2025)", zh: "图 4 · 1950—2025 海报配色时间演变" },
        caption: {
          en: "Long-horizon shift in lightness, saturation, and warmth across 75 years of cinema.",
          zh: "跨越 75 年电影史的明度、饱和度与冷暖倾向长期演变趋势。",
        },
      },
      {
        src: "/images/projects/poster-palette/fig-q4-country.png",
        title: { en: "Fig 5 · Cross-Country Regional Divergence", zh: "图 5 · 跨国家/地区海报配色差异" },
        caption: {
          en: "Original-language regional comparison across major film-producing countries (2001–2025).",
          zh: "2001—2025 年主要电影产区原语言海报的色彩空间差异比较。",
        },
      },
    ],
  },
];

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getProjectsByCategory(category: ProjectCategory): ProjectItem[] {
  return PROJECTS.filter((p) => p.category === category);
}
