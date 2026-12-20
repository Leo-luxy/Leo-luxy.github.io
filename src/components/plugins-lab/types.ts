import type { LocalizedText } from "@/context/LocaleContext";

export type PluginTabSlug =
  | "agy-colab-studio"
  | "agy-flow-studio"
  | "agy-quota-monitor"
  | "agy-better-sidebar";

export type SimTheme = "light" | "dark";

export interface SimChatMessage {
  id: string;
  role: "user" | "agent";
  toolBadge?: string;
  text: LocalizedText;
  bullets?: LocalizedText[];
  time: string;
}

export interface PluginTabMeta {
  slug: PluginTabSlug;
  shortName: string;
  paneTitle: LocalizedText;
  paneBadge: string;
  accentColor: string;
  workspaceName: string;
  sessions: {
    id: string;
    title: string;
    time: string;
    active?: boolean;
  }[];
  installCmd: string;
  repoUrl: string;
  bilibiliUrl: string;
  agensiUrl: string;
  detailUrl: string;
  initialMessages: SimChatMessage[];
}

export const PLUGIN_TABS: PluginTabMeta[] = [
  {
    slug: "agy-colab-studio",
    shortName: "Colab Studio",
    paneTitle: { en: "Colab Studio", zh: "Colab Studio" },
    paneBadge: "CO",
    accentColor: "#f97316",
    workspaceName: "lora-qwen",
    sessions: [
      { id: "s1", title: "L4 LoRA SFT Run", time: "now", active: true },
      { id: "s2", title: "Eval Checkpoint v3", time: "3h" },
      { id: "s3", title: "Dataset Tokenize", time: "1d" },
    ],
    installCmd: "git clone https://github.com/Leo-luxy/agy-colab-studio.git",
    repoUrl: "https://github.com/Leo-luxy/agy-colab-studio",
    bilibiliUrl: "https://www.bilibili.com/video/BV1fXUjzDERH/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/cloud-gpu-training-conductor-preflight-vram-teardown&utm_source=portfolio",
    detailUrl: "/projects/agy-colab-studio/",
    initialMessages: [
      {
        id: "colab-u1",
        role: "user",
        text: {
          en: "Run a Qwen2.5-7B LoRA SFT round on Colab L4 and check my CU balance first.",
          zh: "用 Colab L4 显卡跑一轮 LoRA SFT 微调，先帮我检查 CU 余额。",
        },
        time: "21:25",
      },
      {
        id: "colab-a1",
        role: "agent",
        toolBadge: "colab_preflight · 184.50 CU · L4 High-RAM ready",
        text: {
          en: "Preflight check complete. Awaiting your approval before provisioning a paid GPU VM:",
          zh: "算力预检已完成（先问后开，待确认）：已通过官方 google-colab-cli 只读校验。",
        },
        bullets: [
          {
            en: "Remaining balance: 184.50 CU (0 active VMs · 0.00 CU/h)",
            zh: "账号剩余 184.50 CU，当前 0 个运行中实例（0.00 CU/h）",
          },
          {
            en: "Click Approve & Launch in the right pane to step through the 7-stage lifecycle.",
            zh: "可在右侧切换 L4 / A100 并点击「同意并启动实例」体验 7 阶段生命周期。",
          },
        ],
        time: "21:25",
      },
    ],
  },
  {
    slug: "agy-flow-studio",
    shortName: "Flow Studio",
    paneTitle: { en: "Flow Studio", zh: "Flow Studio" },
    paneBadge: "FS",
    accentColor: "#a855f7",
    workspaceName: "desk-speaker-launch",
    sessions: [
      { id: "f1", title: "Product Keyframes", time: "now", active: true },
      { id: "f2", title: "Banana 3 Edit Pass", time: "1h" },
      { id: "f3", title: "Veo 3.1 Shot Plan", time: "1d" },
    ],
    installCmd: "git clone https://github.com/Leo-luxy/agy-flow-studio.git",
    repoUrl: "https://github.com/Leo-luxy/agy-flow-studio",
    bilibiliUrl: "https://www.bilibili.com/video/BV1JXUjzQET8/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/ai-video-storyboard-director-continuity-gated-pipeline&utm_source=portfolio",
    detailUrl: "/projects/agy-flow-studio/",
    initialMessages: [
      {
        id: "flow-u1",
        role: "user",
        text: {
          en: "Generate a 16:9 keyframe for the desktop speaker as remote_preview so I can mark local edits.",
          zh: "生成桌面音响 16:9 定妆图，先发在线预览，等我圈选局部修改。",
        },
        time: "21:22",
      },
      {
        id: "flow-a1",
        role: "agent",
        toolBadge: "Flow Web · Nano Banana 3 · remote_preview ready",
        text: {
          en: "Shot #1 Take 1 is staged as online preview (not written to disk yet).",
          zh: "分镜候选图已推送到审片舞台（☁️ 在线预览，未下载落盘）。",
        },
        bullets: [
          {
            en: "Use Point / Box / Brush on the HTML5 Canvas to annotate #1 & #2, then send edits back.",
            zh: "在右侧 Canvas 选择「点选物体 / 框选区域 / 涂抹蒙版」标注 #1、#2 后回传修改。",
          },
          {
            en: "Flow credits snapshot: 9,740 / 10,000 remaining (observed via browser UI).",
            zh: "Flow 积分快照：剩余 9,740 / 10,000（纯本地只读记录，零抓包）。",
          },
        ],
        time: "21:23",
      },
    ],
  },
  {
    slug: "agy-quota-monitor",
    shortName: "Quota Monitor",
    paneTitle: { en: "Quota Monitor", zh: "剩余额度" },
    paneBadge: "QM",
    accentColor: "#10b981",
    workspaceName: "quantum-optics-lab",
    sessions: [
      { id: "q1", title: "Phase Retrieval Demo", time: "now", active: true },
      { id: "q2", title: "DCT Unwrap Benchmark", time: "2h" },
      { id: "q3", title: "Zernike Fitting Report", time: "1d" },
    ],
    installCmd: "git clone https://github.com/Leo-luxy/agy-quota-monitor.git",
    repoUrl: "https://github.com/Leo-luxy/agy-quota-monitor",
    bilibiliUrl: "https://www.bilibili.com/video/BV1RwU7zyEvJ/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/agent-context-cost-optimizer-cache-hits-token-audits&utm_source=portfolio",
    detailUrl: "/projects/agy-quota-monitor/",
    initialMessages: [
      {
        id: "qm-u1",
        role: "user",
        text: {
          en: "Compare phase unwrapping error in src/analyzer.py and check my 512K context usage.",
          zh: "帮我对比 src/analyzer.py 的相位解包裹误差，并检查上下文占用。",
        },
        time: "21:25",
      },
      {
        id: "qm-a1",
        role: "agent",
        toolBadge: "Thought 14s · 395.6K / 512K (77%) · Neon / Hydrogen / Flash",
        text: {
          en: "2D DCT Poisson unwrapping converged to 0.012 λ RMS (spec ≤ 0.015 λ).",
          zh: "已完成相位解包裹基准测试，中心孔径波前残差 RMS 收敛至 0.012 λ。",
        },
        bullets: [
          {
            en: "Expand Telemetry on the right to inspect the 512K breakdown and flip months on the heatmap.",
            zh: "在右侧展开「当前对话遥测」查看 512K 三段式构成，并点击热力图 ‹ / › 跨月翻页。",
          },
          {
            en: "Switch to Model Details to toggle merged thinking-tier quota cards.",
            zh: "切到「模型明细」体验合并思考档位，或展开 Flow 积分查看最近消耗流水。",
          },
        ],
        time: "21:25",
      },
    ],
  },
  {
    slug: "agy-better-sidebar",
    shortName: "Better Sidebar",
    paneTitle: { en: "Workspace", zh: "文件工作台" },
    paneBadge: "BS",
    accentColor: "#3b82f6",
    workspaceName: "quantum-optics-lab",
    sessions: [
      { id: "b1", title: "Phase Retrieval Demo", time: "now", active: true },
      { id: "b2", title: "DCT Unwrap Benchmark", time: "2h" },
      { id: "b3", title: "Zernike Fitting Report", time: "1d" },
    ],
    installCmd: "git clone https://github.com/Leo-luxy/agy-better-sidebar.git",
    repoUrl: "https://github.com/Leo-luxy/agy-better-sidebar",
    bilibiliUrl: "https://www.bilibili.com/video/BV1zRUjznE1g/",
    agensiUrl: "https://www.agensi.io/r/LEOLU?to=/skills/workspace-multiformat-inspector-office-csv-md-tiff&utm_source=portfolio",
    detailUrl: "/projects/agy-better-sidebar/",
    initialMessages: [
      {
        id: "bs-u1",
        role: "user",
        text: {
          en: "Inspect @docs/experiment-notes.md equations and review pending Git diffs.",
          zh: "核对 @docs/experiment-notes.md 公式模型并查看未提交 Git Diff。",
        },
        time: "21:20",
      },
      {
        id: "bs-a1",
        role: "agent",
        toolBadge: "Workspace synced · main · 5 Git changes (+71 -3)",
        text: {
          en: "All experiment notes, scripts, PDF reports, and 16-bit interferogram TIFFs are ready in the sidebar.",
          zh: "工作区多标签与 Diff 已就绪，支持在右侧直接编辑代码、切换分支与预览多格式科研文件。",
        },
        bullets: [
          {
            en: "Try the 4 layouts (Split H / Split V / Tree / Preview), search box, and Git · 5 diff mode.",
            zh: "可切换「左右 / 上下 / 仅树 / 仅看」四种布局、搜索文件、或切至「Git · 5」看红绿 Diff。",
          },
          {
            en: "Click @ to copy a relative prompt reference directly to this chat.",
            zh: "点击任意文件的 @ 按钮可将相对路径引用一键复制并联动回传到对话区。",
          },
        ],
        time: "21:21",
      },
    ],
  },
];

export function formatNowTime(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function getSimPalette(simTheme: SimTheme) {
  const isDark = simTheme === "dark";
  return {
    isDark,
    shellBg: isDark ? "bg-[#0d1117] text-slate-100" : "bg-[#f8fafc] text-slate-900",
    paneBg: isDark ? "bg-[#111827]" : "bg-white",
    cardBg: isDark
      ? "bg-[#161f30] border-slate-700/80"
      : "bg-slate-50/90 border-slate-200",
    elevatedBg: isDark
      ? "bg-[#0f172a] border-slate-700/80"
      : "bg-white border-slate-200",
    divider: isDark ? "border-slate-700/75" : "border-slate-200",
    muted: isDark ? "text-slate-400" : "text-slate-500",
    subtle: isDark ? "text-slate-300" : "text-slate-700",
    inputBg: isDark
      ? "bg-[#0b1220] border-slate-700 text-slate-100 placeholder:text-slate-500"
      : "bg-white border-slate-300 text-slate-900 placeholder:text-slate-400",
    pillIdle: isDark
      ? "bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700/80"
      : "bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/80",
  };
}
