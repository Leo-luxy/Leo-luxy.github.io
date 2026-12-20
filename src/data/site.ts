import type { LocalizedText } from "@/context/LocaleContext";

export const SITE_PROFILE = {
  brand: "Leo Luxy",
  handle: "Leo-luxy",
  githubUrl: "https://github.com/Leo-luxy",
  xUrl: "https://x.com/Leoluxy1016",
  xHandle: "Leoluxy1016",
  bilibiliUrl: "https://space.bilibili.com/3493116627650571",
  bilibiliHandle: "AI 救生员",
  agensiUrl: "https://www.agensi.io/r/LEOLU?to=/creators/leo-lu&utm_source=portfolio",
  agensiShort: "agensi.io/r/LEOLU",
  agensiHandle: "leo-lu",
  wechat: "L18974942790",
  email: "luleo856@gmail.com",
  avatar: "/images/avatar.png",
  eyebrow: {
    en: "PLAIN TECH · PRACTICAL TOOLS · HUMAN-FIRST",
    zh: "祛魅科技 · 实用工具 · 人话优先",
  } satisfies LocalizedText,
  headline: "Leo Luxy",
  persona: {
    en: "Fool · Lazybones · Anti-Tech-Hype",
    zh: "愚者、懒人、反科技高大上",
  } satisfies LocalizedText,
  subline: {
    en: "Taking tech off its pedestal — turning it into plain, practical tools everyday people can actually understand and use.",
    zh: "让科技不再高大上，变成普通人看得懂、用得明白的样子。",
  } satisfies LocalizedText,
  pills: [
    { en: "AI Applications", zh: "AI 应用工程" },
    { en: "Agent Tooling", zh: "智能体插件" },
    { en: "Quantitative Research", zh: "量化与实证研究" },
  ] satisfies LocalizedText[],
  stats: [
    {
      value: "3",
      label: { en: "Focus Domains", zh: "核心方向" },
    },
    {
      value: "9+",
      label: { en: "Featured Works", zh: "精选公开项目" },
    },
    {
      value: "Leo-luxy",
      label: { en: "GitHub", zh: "GitHub 主页" },
    },
  ],
  quote: {
    en: "“Good technology shouldn't intimidate — it should be clear enough to understand and simple enough to use.”",
    zh: "“好的技术不该故作高深，而该让普通人看得懂、用得明白。”",
  } satisfies LocalizedText,
};

export const UI_COPY = {
  nav: {
    home: { en: "Home", zh: "首页" },
    projects: { en: "Projects", zh: "项目" },
    plugins: { en: "Plugins Lab", zh: "插件体验台" },
    about: { en: "About", zh: "关于" },
  },
  hero: {
    scroll: "SCROLL",
    viewProjects: { en: "Explore Projects", zh: "浏览项目" },
    aboutMe: { en: "About & Skills", zh: "技能与关于" },
  },
  github: {
    title: { en: "GitHub Activity", zh: "GitHub 活跃记录" },
    subtitle: {
      en: "Consistent shipping across cross-platform apps, IDE plugins, and empirical data pipelines.",
      zh: "持续交付跨平台桌面/移动应用、IDE 侧边栏插件与实证数据分析流水线。",
    },
    viewProfile: { en: "View GitHub", zh: "访问 GitHub" },
    fallbackNote: {
      en: "Contribution chart loads from ghchart.rshah.org — click below to inspect live repositories on GitHub.",
      zh: "贡献热力图由 ghchart.rshah.org 实时生成，点击下方按钮可直接查看 GitHub 仓库。",
    },
  },
  projectsSection: {
    title: { en: "Selected Projects", zh: "精选项目" },
    subtitle: {
      en: "Organized into Open Source Software, Plugin Tools, and Academic Research.",
      zh: "按「开源软件」「插件工具」「学术研究」三大板块持续收录与展示。",
    },
    allRepos: { en: "All repositories", zh: "全部仓库" },
    filters: {
      all: { en: "All", zh: "全部" },
      software: { en: "Open Source Software", zh: "开源软件" },
      plugin: { en: "Plugin Tools", zh: "插件工具" },
      research: { en: "Academic Research", zh: "学术研究" },
    },
    sections: {
      software: {
        index: "01",
        title: { en: "Open Source Software", zh: "开源软件" },
        desc: {
          en: "Standalone cross-platform desktop and native mobile applications engineered for real daily workflows.",
          zh: "面向真实高频工作流与日常体验打造的独立跨平台桌面及原生移动软件。",
        },
      },
      plugin: {
        index: "02",
        title: { en: "Plugin Tools", zh: "插件工具" },
        desc: {
          en: "Lightweight, zero-bloat Sidecar and MCP App extensions built for the Google Antigravity 2.0 IDE.",
          zh: "专为 Google Antigravity 2.0 打造的轻量化、低侵入 Sidecar 与 MCP App 扩展插件。",
        },
        tryLab: {
          en: "Try Live Antigravity Workbench (6 Plugins) →",
          zh: "在线交互体验 6 款插件工作台 →",
        },
      },
      research: {
        index: "03",
        title: { en: "Academic Research", zh: "学术研究" },
        desc: {
          en: "Reproducible empirical studies with auditable datasets, statistical tests, and publication charts.",
          zh: "具备可复现数据基线、严谨统计检验与出版级图表的实证研究项目。",
        },
      },
    },
    card: {
      details: { en: "View details", zh: "查看详情" },
      source: { en: "Source", zh: "源码" },
      visitSite: { en: "Visit site", zh: "访问官网" },
      download: { en: "Download", zh: "下载软件" },
      bilibili: { en: "Bilibili", zh: "B 站视频" },
      agensi: { en: "Agensi", zh: "Agensi" },
      viewRepo: { en: "View repo", zh: "查看仓库" },
    },
  },
  detail: {
    backToProjects: { en: "Back to Projects", zh: "返回项目列表" },
    overview: { en: "Overview", zh: "项目概述" },
    highlights: { en: "Key Capabilities", zh: "核心特性" },
    architecture: { en: "Engineering & Methodology", zh: "工程架构与方法" },
    gallery: { en: "Visual Showcase", zh: "图文与界面展示" },
    galleryHint: {
      en: "Click any figure or screenshot to inspect in full resolution.",
      zh: "点击任意截图或研究图表，可放大查看高清细节。",
    },
    techStack: { en: "Tech Stack", zh: "技术栈" },
    links: { en: "Resources", zh: "相关链接" },
    bilibiliVideo: { en: "Bilibili Video", zh: "B 站演示视频" },
    agensiSkill: { en: "Agensi Skill", zh: "Agensi 技能" },
    previous: { en: "Previous", zh: "上一个" },
    next: { en: "Next", zh: "下一个" },
  },
  pluginsLab: {
    eyebrow: {
      en: "ANTIGRAVITY 2.0 · LIVE INTERACTIVE PLAYGROUND",
      zh: "ANTIGRAVITY 2.0 · 纯前端高保真交互体验台",
    },
    title: {
      en: "Antigravity Plugin Suite Workbench",
      zh: "Antigravity Plugin Suite 在线交互体验台",
    },
    subtitle: {
      en: "Explore all six Auxiliary Pane plugins inside an interactive 3-column Antigravity 2.0 desktop shell — monitor multi-agent DAGs & distill SKILL.md, triage anti-bloat academic peer reviews, approve cloud GPUs, annotate Flow previews, flip quota heatmaps, and edit workspace tabs with live Git diff.",
      zh: "在浏览器中直接体验 6 款嵌入 Antigravity 2.0 三栏桌面壳的右侧辅助面板插件——追踪多代理拓扑与一键蒸馏 SKILL.md、按 8 大顶刊透镜做防膨胀拍板审稿、模拟云端 GPU 先问后开审批、在 Canvas 圈选香蕉 3 选区改图、跨月翻页查看 512K 遥测热力图，以及体验多标签 Git Diff 与科研 TIFF 预览。",
    },
    disclaimer: {
      en: "100% client-side sandbox using desensitized sample data (/workspace/vision-defect-pipeline, /workspace/fault-diagnosis-eswa, /workspace/quantum-optics-lab, /workspace/lora-qwen, al***@example.com).",
      zh: "纯前端交互沙盒，所有路径与账号均为脱敏演示数据（/workspace/vision-defect-pipeline、/workspace/fault-diagnosis-eswa、/workspace/quantum-optics-lab、/workspace/lora-qwen、al***@example.com）。",
    },
    tryPlugin: {
      en: "Try Live Demo",
      zh: "在线交互体验",
    },
    viewDetails: {
      en: "Project Details",
      zh: "查看项目详情",
    },
    viewRepo: {
      en: "GitHub Repo",
      zh: "GitHub 仓库",
    },
    viewAgensi: {
      en: "Agensi Skill",
      zh: "Agensi 技能",
    },
    copyInstall: {
      en: "Copy install command",
      zh: "复制安装命令",
    },
  },
  about: {
    eyebrow: "PROFILE & CAPABILITIES",
    title: { en: "About Leo Luxy", zh: "关于 Leo Luxy" },
    intro: {
      en: "A lazy builder who dislikes pretentious tech jargon. I focus on turning messy quant data, AI capabilities, and developer workflows into straightforward desktop software and plugins that ordinary people can actually understand and use.",
      zh: "一个讨厌把技术包装得高大上的懒人开发者。我习惯把繁琐的量化数据、AI 能力与开发辅助工具，做成人人看得懂、拿来就能上手的踏实软件。",
    },
    focusTitle: { en: "Current Focus", zh: "当前研究与开发方向" },
    focusItems: [
      {
        title: { en: "Quantitative Decision Systems", zh: "量化选股与决策工作台" },
        desc: {
          en: "Building closed-loop screening, backtesting, and multi-dimensional AI cross-verification tools with strict point-in-time hygiene.",
          zh: "围绕全市场扫描、回测校验与多维大模型交叉研判，构建具备严格时间隔离的量化闭环系统。",
        },
      },
      {
        title: { en: "Agentic IDE Tooling", zh: "AI IDE 生态扩展工具" },
        desc: {
          en: "Designing local-first sidecars for conversation telemetry, quota tracking, multi-format document rendering, and workspace navigation.",
          zh: "聚焦本地化 Sidecar 架构，实现会话遥测、额度监控、多格式文档即时预览与工作区效率增强。",
        },
      },
      {
        title: { en: "Empirical Data Pipelines", zh: "大规模实证数据与可视化" },
        desc: {
          en: "Turning messy cross-decade datasets into auditable, bias-controlled statistical findings and reproducible report artifacts.",
          zh: "从跨年代大规模原始数据出发，通过抗偏误采样与统计建模产出可一键复核的实证结论与图件。",
        },
      },
    ],
    skillsTitle: { en: "Technical Matrix", zh: "技术能力矩阵" },
    educationTitle: { en: "Education", zh: "教育背景" },
    awardsTitle: { en: "Honors & Awards", zh: "获奖与荣誉" },
    toolsTitle: { en: "Tools & Platforms", zh: "常用工具与运行环境" },
    contactTitle: { en: "Get in Touch", zh: "联系方式" },
    contactDesc: {
      en: "Open to technical discussions, open-source collaboration, and research exchanges.",
      zh: "欢迎围绕 AI 工程、量化工具与实证研究展开技术交流与开源协作。",
    },
  },
  footer: {
    blurb: {
      en: "Taking tech off its pedestal — making practical tools easy to understand and effortless to use.",
      zh: "让科技不再高大上，变成普通人看得懂、用得明白的日常工具。",
    },
    navigate: { en: "Navigate", zh: "页面导航" },
    categories: { en: "Collections", zh: "项目板块" },
    friends: { en: "Friends", zh: "朋友" },
    contact: { en: "Contact", zh: "联系" },
    rights: {
      en: "© 2026 Leo Luxy. All rights reserved.",
      zh: "© 2026 Leo Luxy. 保留所有权利。",
    },
  },
};

export interface FriendLink {
  name: LocalizedText;
  url: string;
}

export const FRIENDS: FriendLink[] = [
  {
    name: { en: "Zhang Yi (张翼)", zh: "张翼" },
    url: "https://zhangyi.online/",
  },
  {
    name: { en: "rainbow", zh: "rainbow" },
    url: "https://github.com/liupoxiao",
  },
];

export const EDUCATION_LIST = [
  {
    school: {
      en: "Sun Yat-sen University (SYSU)",
      zh: "中山大学",
    },
    college: {
      en: "School of Artificial Intelligence · Undergraduate",
      zh: "人工智能学院 · 本科生",
    },
    period: {
      en: "Class of 2025 (2025 – Present)",
      zh: "2025 级在读",
    },
  },
];

export const AWARDS_LIST = [
  {
    title: {
      en: "National Scholarship",
      zh: "国家奖学金",
    },
    badge: { en: "National Honor", zh: "国家级" },
    org: {
      en: "Ministry of Education of P.R.C.",
      zh: "教育部颁发 · 本科生国家奖学金",
    },
    year: "2026",
  },
  {
    title: {
      en: "SYSU First-Class Scholarship for Outstanding Students",
      zh: "中山大学优秀学生奖学金一等奖",
    },
    badge: { en: "University 1st Class", zh: "校级一等" },
    org: {
      en: "Sun Yat-sen University",
      zh: "中山大学",
    },
    year: "2026",
  },
  {
    title: {
      en: "16th MathorCup Mathematical Application Challenge · National Second Prize",
      zh: "第十六届 MathorCup 数学应用挑战赛 · 全国二等奖",
    },
    badge: { en: "National 2nd Prize", zh: "全国二等奖" },
    org: {
      en: "Chinese Society of Optimization, Overall Planning and Economic Mathematics (Undergraduate Group)",
      zh: "中国优选法统筹法与经济数学研究会 · 本科生组",
    },
    year: "2026.06",
  },
  {
    title: {
      en: "Contemporary Undergraduate Mathematical Contest in Modeling (CUMCM) · Guangdong Second Prize",
      zh: "全国大学生数学建模竞赛 · 广东赛区二等奖",
    },
    badge: { en: "Provincial 2nd Prize", zh: "省赛二等奖" },
    org: {
      en: "CSIAM · Guangdong Division (Undergraduate Group)",
      zh: "全国大学生数学建模竞赛广东赛区组委会 · 本科组",
    },
    year: "2026",
  },
];

export interface SkillGroup {
  group: LocalizedText;
  items: { name: string; level: number; note: LocalizedText }[];
}

export const SKILL_MATRIX: SkillGroup[] = [
  {
    group: { en: "AI & Agent Engineering", zh: "AI 与智能体工程" },
    items: [
      {
        name: "LLM Orchestration & Prompting",
        level: 2,
        note: { en: "Multi-dimensional evaluation, Ollama & OpenAI APIs", zh: "多维研判引擎、Ollama 与云端双模调度" },
      },
      {
        name: "IDE Sidecars & Telemetry Hooks",
        level: 2,
        note: { en: "Non-intrusive hooks, real-time token & quota tracking", zh: "低侵入钩子、毫秒级遥测与额度监控" },
      },
      {
        name: "Local-First AI Workflows",
        level: 1,
        note: { en: "Offline rendering, JSON/CSV pipelines, privacy guard", zh: "本地离线渲染、安全沙箱与隐私隔离" },
      },
    ],
  },
  {
    group: { en: "Quantitative & Data Science", zh: "量化分析与数据科学" },
    items: [
      {
        name: "Python / Pandas / NumPy / SciPy",
        level: 2,
        note: { en: "ETL pipelines, statistical tests, vectorized backtests", zh: "数据清洗、统计检验与向量化回测" },
      },
      {
        name: "Multi-Source Financial Data",
        level: 2,
        note: { en: "Tushare, akshare, TA-Lib, snapshot fingerprint checks", zh: "多源行情聚合、TA-Lib 与快照指纹校验" },
      },
      {
        name: "Publication Visualization",
        level: 1,
        note: { en: "Matplotlib, Seaborn, color-space & trend modeling", zh: "出版级图表绘制、色彩空间与趋势建模" },
      },
    ],
  },
  {
    group: { en: "Full-Stack & Desktop", zh: "全栈与桌面客户端" },
    items: [
      {
        name: "TypeScript / React / Next.js",
        level: 1,
        note: { en: "App Router, Tailwind CSS, responsive web UIs", zh: "App Router、Tailwind CSS 与现代交互界面" },
      },
      {
        name: "Desktop & Cross-Platform Delivery",
        level: 2,
        note: { en: "Native desktop packaging, Homebrew Tap, GitHub Actions", zh: "跨平台桌面端打包、Homebrew 与 CI/CD" },
      },
      {
        name: "Node.js / Local HTTP Services",
        level: 1,
        note: { en: "Zero-dependency local servers, SSE/file watching", zh: "零依赖本地服务、文件监听与流式预览" },
      },
    ],
  },
];

export const TOOL_GROUPS = [
  {
    category: { en: "Languages & Runtimes", zh: "语言与运行时" },
    items: ["Python", "TypeScript", "JavaScript", "Node.js", "SQL", "Bash"],
  },
  {
    category: { en: "Frameworks & Libraries", zh: "框架与核心库" },
    items: ["Next.js", "React", "Tailwind CSS", "Pandas", "TA-Lib", "KaTeX", "PyMuPDF"],
  },
  {
    category: { en: "AI & Infrastructure", zh: "AI 与工程基建" },
    items: ["DeepSeek / OpenAI", "Ollama", "Antigravity 2.0", "GitHub Actions", "Homebrew", "Git"],
  },
];
