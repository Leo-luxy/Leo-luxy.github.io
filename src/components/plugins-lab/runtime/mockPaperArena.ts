import type { AgentEventEmitter, PluginRuntimeController } from "./types";

interface DemoCard {
  id: string;
  bucket: "major" | "polish";
  perspective: string;
  title: string;
  critique: string;
  verbatimQuote: string;
  proposedRewrite: string;
  rebuttalDraft: string;
  thesisImpact: string;
  location: {
    found: boolean;
    relPath: string;
    absPath: string;
    startLine: number;
    endLine: number;
    sectionRole: string;
    sectionTitle: string;
    snippet: string;
  };
  beforeWords: number;
  afterWords: number;
  actualDeltaWords: number;
  trimCandidate: {
    verbatimQuote: string;
    reason: string;
    relPath: string;
    startLine: number;
    wordsSaved: number;
    found: boolean;
  } | null;
  useTrimCandidate: boolean;
  guardrails: {
    defensivePatchWarning: boolean;
    topHeavyWarning: boolean;
    swapRequiredWarning: boolean;
    offAxisWarning: boolean;
    warnings: Array<{ code: string; severity: string; message: string }>;
  };
  decision: "edit_body" | "rebuttal_only" | "appendix_todo" | "ignore";
  userTouched: boolean;
}

const CATEGORIES = [
  {
    id: "cat_engineering_ai",
    shortLabel: "工程智能长文",
    name: "智能系统与工程应用长文",
    description: "强调系统闭环、公平基准、统计显著性与计算开销权衡。",
  },
  {
    id: "cat_cs_conference",
    shortLabel: "CS/AI 顶会",
    name: "计算机与 AI 双盲顶会",
    description: "严格限页 + 附录分流 + 双盲匿名合规。",
  },
  {
    id: "cat_optics_physics",
    shortLabel: "光学物理测量",
    name: "光学、物理与精密测量",
    description: "严查物理机制闭环、标定参数完备性与理论-仿真-实测互证。",
  },
];

const VENUES = [
  {
    id: "elsevier_eswa",
    categoryId: "cat_engineering_ai",
    categoryLabel: "工程智能长文",
    shortLabel: "ESWA / Elsevier",
    cleanTitle: "Elsevier 智能与工程应用 (ESWA / KBS / EAAI)",
    name: "Elsevier 智能与工程应用 (ESWA / KBS / EAAI / InfoFusion)",
    peerReviewBadge: "双盲/单盲",
    wordBudgetMode: "balanced" as const,
    maxNetWords: 80,
    pageLimitHint: "重工程应用闭环与统计显著性（整篇净增建议 ≤ +80 词）",
    defaultRevisionStyle: "elsevier_blue" as const,
    supportsHighlightsCheck: true,
    rhetoricPreference: "应用决策价值明确、机理协同清楚、实验统计严谨",
    deskRejectTriggers: [
      "缺少独立 Highlights 文件或任一条超过 85 字符（含空格）",
      "缺失 CRediT、利益冲突（COI）或数据可用性声明",
    ],
    redlines: [
      "智能系统定位与真实决策闭环",
      "统计显著性与 FLOPs/延迟计算开销对比",
      "Highlights 3–5 条且每条含空格 ≤ 85 字符",
    ],
  },
  {
    id: "ieee_transactions",
    categoryId: "cat_engineering_ai",
    categoryLabel: "工程智能长文",
    shortLabel: "IEEE Trans.",
    cleanTitle: "IEEE Transactions 长文 (TSP / TIM / TNNLS)",
    name: "IEEE Transactions 信号/控制/测量长文 (TSP / TIM / TNNLS / TCYB)",
    peerReviewBadge: "单盲审稿",
    wordBudgetMode: "balanced" as const,
    maxNetWords: 80,
    pageLimitHint: "摘要 150–250 词无引用无公式（≤ +80 词）",
    defaultRevisionStyle: "clean" as const,
    supportsHighlightsCheck: false,
    rhetoricPreference: "符号首次定义严谨、假设边界明确、复杂度分析完备",
    deskRejectTriggers: ["摘要超 250 词或包含 \\cite 与独立公式"],
    redlines: ["摘要 150–250 词独立自解释", "理论假设与实测延迟闭环"],
  },
  {
    id: "ai_conference",
    categoryId: "cat_cs_conference",
    categoryLabel: "CS/AI 顶会",
    shortLabel: "AI 顶会",
    cleanTitle: "AI 与计算机顶会 (NeurIPS / ICLR / CVPR / ICML)",
    name: "AI 与计算机顶会 (NeurIPS / ICLR / CVPR / ACL / ICML)",
    peerReviewBadge: "双盲审稿",
    wordBudgetMode: "page_cap_appendix" as const,
    maxNetWords: 40,
    pageLimitHint: "8–9 页正文死线（次要消融强制分流 Appendix）",
    defaultRevisionStyle: "clean" as const,
    supportsHighlightsCheck: false,
    rhetoricPreference: "Novelty 边界锋利、公平 SOTA 对比、双盲绝对匿名",
    deskRejectTriggers: [
      "双盲匿名泄露（机构名/致谢/裸 GitHub 仓库）",
      "缺少 Limitations 或 Paper Checklist",
    ],
    redlines: ["严格双盲匿名合规", "正文 ≤ +40 词，次要证明移入附录"],
  },
  {
    id: "optics_letters",
    categoryId: "cat_optics_physics",
    categoryLabel: "光学物理测量",
    shortLabel: "Optics Letters",
    cleanTitle: "Optics Letters / Optica 快报",
    name: "Optics Letters (4 页严格红线)",
    peerReviewBadge: "单盲审稿",
    wordBudgetMode: "strict_zero" as const,
    maxNetWords: 0,
    pageLimitHint: "4 页死线，几乎零膨胀（净增 Δ ≤ 0 词，增一句必须删一句）",
    defaultRevisionStyle: "clean" as const,
    supportsHighlightsCheck: false,
    rhetoricPreference: "极度凝练、物理机制直接、标定参数零遗漏",
    deskRejectTriggers: ["超出 4 页排版死线"],
    redlines: ["Δ ≤ 0 词严格等量替换", "核心波前/信噪比实测误差闭环"],
  },
];

function buildInitialCards(): DemoCard[] {
  return [
    {
      id: "card-major-1",
      bucket: "major",
      perspective: "统计显著性与计算开销",
      title: "补充多随机种子显著性检验并等量裁剪背景冗余",
      critique:
        "主实验表仅报告单次运行 F1-score，缺少 5-seed 方差与 Wilcoxon 检验；建议等量替换实验小节第 2 段并勾选冗余句对冲。",
      verbatimQuote:
        "Our proposed framework achieves 94.8% F1-score on the bearing fault benchmark, outperforming baseline CNNs and Transformers.",
      proposedRewrite:
        "Across 5 random seeds, our framework achieves $94.8 \\pm 0.3\\%$ F1-score ($p < 0.01$, Wilcoxon signed-rank test) with only $1.42\\,\\text{M}$ parameters and $3.8\\,\\text{ms}$ inference latency.",
      rebuttalDraft:
        "We have added 5-seed mean±std, Wilcoxon test p-values, and FLOPs/latency measurements in Table 3 while trimming redundant CNN recap sentences.",
      thesisImpact: "直接加固核心对比可信度，避免 ESWA 二审以孤证驳回。",
      location: {
        found: true,
        relPath: "sections/experiments.tex",
        absPath: "/workspace/fault-diagnosis-eswa/sections/experiments.tex",
        startLine: 112,
        endLine: 116,
        sectionRole: "experiments",
        sectionTitle: "4.2 Main Benchmark Results",
        snippet: "Our proposed framework achieves 94.8% F1-score...",
      },
      beforeWords: 17,
      afterWords: 28,
      actualDeltaWords: 11,
      trimCandidate: {
        verbatimQuote:
          "In recent years, deep learning architectures such as CNN and Transformer have been widely adopted in numerous industrial scenarios.",
        reason: "教科书式背景堆砌，可直接裁剪对冲净增字数。",
        relPath: "sections/experiments.tex",
        startLine: 98,
        wordsSaved: 19,
        found: true,
      },
      useTrimCandidate: true,
      guardrails: {
        defensivePatchWarning: false,
        topHeavyWarning: false,
        swapRequiredWarning: false,
        offAxisWarning: false,
        warnings: [],
      },
      decision: "edit_body",
      userTouched: false,
    },
    {
      id: "card-major-2",
      bucket: "major",
      perspective: "防防御性补丁护栏",
      title: "避免在引言开场写入局限性免责声明",
      critique:
        "草稿第 24 行新增的“However, our model has not been tested on extreme temperatures”属于头重脚轻的防御性补丁，会削弱摘要与引言的冲击力。",
      verbatimQuote:
        "However, the generalization under extreme thermal drift has not yet been fully verified in field deployments.",
      proposedRewrite:
        "Field validation under extreme thermal drift is scoped to future online calibration work.",
      rebuttalDraft:
        "Keep the Introduction focused on the core diagnostic breakthrough; address thermal drift scope cleanly in Section 5 (Limitations) or the Rebuttal.",
      thesisImpact: "防止首屏自曝短板拉低审稿人第一印象分。",
      location: {
        found: true,
        relPath: "sections/introduction.tex",
        absPath: "/workspace/fault-diagnosis-eswa/sections/introduction.tex",
        startLine: 24,
        endLine: 27,
        sectionRole: "introduction",
        sectionTitle: "1. Introduction",
        snippet: "However, the generalization under extreme thermal drift...",
      },
      beforeWords: 16,
      afterWords: 14,
      actualDeltaWords: -2,
      trimCandidate: null,
      useTrimCandidate: false,
      guardrails: {
        defensivePatchWarning: true,
        topHeavyWarning: true,
        swapRequiredWarning: false,
        offAxisWarning: false,
        warnings: [
          {
            code: "top_heavy",
            severity: "danger",
            message: "护栏拦截：严禁向 Intro 开场插入免责声明补丁，建议默认仅回复/保持原文。",
          },
        ],
      },
      decision: "rebuttal_only",
      userTouched: false,
    },
    {
      id: "card-polish-1",
      bucket: "polish",
      perspective: "物理机制表述",
      title: "明确谐波抑制滤波器的截止频率物理量纲",
      critique: "第 68 行公式下方未标出采样率归一化单位，建议补全 $f_c = 0.18 f_s$。",
      verbatimQuote: "The notch filter cutoff is set to 0.18 across all runs.",
      proposedRewrite: "The notch filter cutoff is set to $f_c = 0.18 f_s$ across all runs.",
      rebuttalDraft: "Normalized cutoff frequency is now explicitly referenced to sampling rate f_s.",
      thesisImpact: "提升公式复现性与 IEEE/Optics 符号严谨度。",
      location: {
        found: true,
        relPath: "sections/method.tex",
        absPath: "/workspace/fault-diagnosis-eswa/sections/method.tex",
        startLine: 68,
        endLine: 69,
        sectionRole: "method",
        sectionTitle: "3.1 Physics-Guided Filter",
        snippet: "The notch filter cutoff is set to 0.18...",
      },
      beforeWords: 11,
      afterWords: 14,
      actualDeltaWords: 3,
      trimCandidate: null,
      useTrimCandidate: false,
      guardrails: {
        defensivePatchWarning: false,
        topHeavyWarning: false,
        swapRequiredWarning: false,
        offAxisWarning: false,
        warnings: [],
      },
      decision: "edit_body",
      userTouched: false,
    },
  ];
}

function buildVenueChecks(venueId: string) {
  if (venueId === "elsevier_eswa") {
    return [
      {
        id: "hl",
        label: "Highlights 长度预检",
        detail: "5 条 · 1 条超 85 字符（第 3 条 91 字符）",
        status: "warn",
        expandable: "3. Physics-guided sparse filtering consistently outperforms state-of-the-art deep models now (91 chars)",
      },
      { id: "credit", label: "CRediT 作者贡献", detail: "已检测到 \\section*{CRediT}", status: "ok" },
      { id: "coi", label: "利益冲突声明 (COI)", detail: "已包含 Declaration of Competing Interest", status: "ok" },
      { id: "data", label: "数据可用性声明", detail: "已包含 Data Availability", status: "ok" },
    ];
  }
  if (venueId === "ai_conference") {
    return [
      { id: "anon", label: "双盲匿名泄露检查", detail: "未检测到机构名或裸 GitHub 链接", status: "ok" },
      { id: "lim", label: "Limitations 章节", detail: "已在第 5.3 节检测到独立 Limitations", status: "ok" },
      { id: "chk", label: "Paper Checklist", detail: "建议在提交附录前补全 Reproducibility 勾选表", status: "warn" },
    ];
  }
  if (venueId === "optics_letters") {
    return [
      { id: "page", label: "4 页死线预检", detail: "当前估算 3.92 页，净增预算锁定 ≤ 0 词", status: "danger" },
      { id: "sym", label: "物理量纲与单位", detail: "检测到 1 处未标明归一化频率参考量 f_s", status: "warn" },
    ];
  }
  return [
    { id: "abs", label: "摘要字数与纯净度", detail: "198 词（符合 150–250 词），无引用无独立公式", status: "ok" },
    { id: "kw", label: "IEEEkeywords 索引词", detail: "已包含 5 个规范索引词", status: "ok" },
    { id: "lat", label: "复杂度与延迟披露", detail: "建议在 Table 3 补充硬件平台型号", status: "info" },
  ];
}

export function createPaperArenaRuntime(
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  let mode: "manuscript" | "reading" = "manuscript";
  let revisionStyle: "elsevier_blue" | "clean" = "elsevier_blue";
  let venueId = "elsevier_eswa";
  let coreThesis = {
    claim: "Physics-guided sparse filtering stabilizes industrial fault diagnosis under low-SNR shift.",
    primaryMetric: "5-seed Macro-F1 & inference latency (ms)",
    nonGoals: "Extreme thermal chamber hardware redesign",
  };
  let reviewerInput = "";
  let cards: DemoCard[] = buildInitialCards();

  const buildSnapshot = () => {
    const activeVenue = VENUES.find((v) => v.id === venueId) || VENUES[0];
    const editBodyCards = cards.filter((c) => c.decision === "edit_body");
    const netDeltaWords = editBodyCards.reduce((sum, c) => {
      const saved = c.useTrimCandidate && c.trimCandidate ? c.trimCandidate.wordsSaved : 0;
      return sum + (c.actualDeltaWords - saved);
    }, 0);
    const warningCount = cards.reduce((s, c) => s + c.guardrails.warnings.length, 0);
    const status =
      netDeltaWords > activeVenue.maxNetWords
        ? "bloated"
        : netDeltaWords >= activeVenue.maxNetWords - 15
          ? "near_cap"
          : "lean";

    return {
      session: {
        conversationId: "demo-pa-conv",
        mode,
        revisionStyle,
        venueId,
        manuscriptPath: "/workspace/fault-diagnosis-eswa/main.tex",
        manuscriptFormat: "tex",
        manuscriptTotalWords: 6420,
        texMacros: {},
        updatedAt: new Date().toISOString(),
        preflight: {
          detectedVenueId: "elsevier_eswa",
          matchedJournal: "Expert Systems with Applications",
          fileCount: 6,
          isElsevierDetected: true,
          hasCredit: true,
          hasCompetingInterest: true,
          hasDataAvailability: true,
          highlights: {
            found: true,
            file: "highlights.tex",
            count: 5,
            countValid: true,
            overLimitCount: 1,
            ok: false,
            items: [
              { index: 1, text: "Physics-guided sparse filter improves low-SNR fault diagnosis.", length: 62, overLimit: false },
              { index: 2, text: "Five-seed validation yields 94.8% F1 with 3.8 ms latency.", length: 57, overLimit: false },
              { index: 3, text: "Physics-guided sparse filtering consistently outperforms state-of-the-art deep models now", length: 91, overLimit: true },
            ],
          },
        },
        coreThesis,
        reviewerInput,
        summary:
          mode === "reading"
            ? "已提炼 3 条批判性精读洞察与组会提问弹药，严控篇幅无冗余摘抄。"
            : "已锁定 1 句话核心立意，按「投稿前防膨胀自查」口径给出 2 条必改与 1 条润色，当前净增字数受控。",
        majorItems: cards.filter((c) => c.bucket === "major"),
        polishItems: cards.filter((c) => c.bucket === "polish"),
        nitpicks: [
          { id: "n1", title: "图表引用格式统一", detail: "全文建议统一使用 Fig.~\\ref{...} 而非 Figure", location: "sections/method.tex:44" },
          { id: "n2", title: "参考文献年份核查", detail: "建议调用 citation-checker 复核 2 条预印本 DOI", location: "refs.bib:89" },
        ],
        readingHighlights:
          mode === "reading"
            ? {
                breakthrough: "将物理频带稀疏约束内嵌进残差卷积首层，降低低信噪比过拟合。",
                transferable: "可直接将该 5-seed + 延迟对比矩阵迁移到光学波前反演基准。",
              }
            : null,
      },
      categories: CATEGORIES,
      venues: VENUES,
      activeVenue,
      venueChecks: buildVenueChecks(venueId),
      balance: {
        total: cards.length,
        decided: cards.filter((c) => c.userTouched).length,
        editBodyCount: editBodyCards.length,
        rebuttalOnlyCount: cards.filter((c) => c.decision === "rebuttal_only").length,
        appendixCount: cards.filter((c) => c.decision === "appendix_todo").length,
        ignoredCount: cards.filter((c) => c.decision === "ignore").length,
        netDeltaWords,
        maxNetWords: activeVenue.maxNetWords,
        warningCount,
        status,
        label:
          status === "bloated"
            ? "超预算 · 需裁剪"
            : status === "near_cap"
              ? "接近篇幅上限"
              : "篇幅精悍受控",
      },
      contextSyncSummary: `已同步 ${editBodyCards.length} 处正文修改方案`,
    };
  };

  return {
    handleMcpTool(name, args) {
      if (name === "app_get_state" || name === "app_reload_manuscript" || name === "app_load_manuscript") {
        return { content: [{ type: "text", text: "ok" }], structuredContent: buildSnapshot() };
      }
      if (name === "app_update_settings") {
        if (args.mode === "manuscript" || args.mode === "reading") mode = args.mode;
        if (args.revisionStyle === "elsevier_blue" || args.revisionStyle === "clean") revisionStyle = args.revisionStyle;
        if (typeof args.venueId === "string" && VENUES.some((v) => v.id === args.venueId)) {
          venueId = args.venueId;
          onAgentEvent({
            toolBadge: `app_update_settings · Venue: ${venueId}`,
            text: {
              en: `Switched review lens to ${VENUES.find((v) => v.id === venueId)?.shortLabel} and refreshed 0-Token preflight checks.`,
              zh: `已切换审稿透镜至「${VENUES.find((v) => v.id === venueId)?.shortLabel}」，并实时重算 0-Token 预检规则与篇幅预算。`,
            },
          });
        }
        if (args.coreThesis && typeof args.coreThesis === "object") {
          coreThesis = { ...coreThesis, ...(args.coreThesis as typeof coreThesis) };
        }
        if (typeof args.reviewerInput === "string") reviewerInput = args.reviewerInput;
        return { content: [{ type: "text", text: "ok" }], structuredContent: buildSnapshot() };
      }
      if (name === "app_set_card_decision") {
        const cardId = String(args.cardId || "");
        cards = cards.map((c) => {
          if (c.id !== cardId) return c;
          return {
            ...c,
            decision: (args.decision as DemoCard["decision"]) || c.decision,
            useTrimCandidate:
              typeof args.useTrimCandidate === "boolean"
                ? args.useTrimCandidate
                : c.useTrimCandidate,
            userTouched: true,
          };
        });
        return { content: [{ type: "text", text: "ok" }], structuredContent: buildSnapshot() };
      }
      if (name === "app_confirm_all_decisions") {
        cards = cards.map((c) => ({ ...c, userTouched: true }));
        return { content: [{ type: "text", text: "ok" }], structuredContent: buildSnapshot() };
      }
      if (name === "app_build_action_payload") {
        const action = String(args.action || "apply_diff");
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            prompt: `执行 Paper Arena 动作：${action}`,
            quickPrompt: `执行 Paper Arena ${action}`,
            standalonePrompt: `执行 Paper Arena ${action}`,
            contextLabel: action,
            contextBody: "",
            markdown: "# Rebuttal Matrix Preview",
            sessionId: "demo-pa-conv",
            baselineUpdatedAt: new Date().toISOString(),
          },
        };
      }
      if (name === "app_direct_export") {
        onAgentEvent({
          toolBadge: "app_direct_export · 0-Token Markdown Saved",
          text: {
            en: "Exported rebuttal checklist to /workspace/fault-diagnosis-eswa/main_revision_checklist.md.",
            zh: "已 0-Token 直接落盘导出自查/Rebuttal 对照清单至 main_revision_checklist.md。",
          },
        });
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            ...buildSnapshot(),
            writtenPath: "/workspace/fault-diagnosis-eswa/main_revision_checklist.md",
          },
        };
      }
      if (name === "app_try_server_dispatch") {
        return { content: [{ type: "text", text: "unavailable" }], structuredContent: { dispatched: false } };
      }
      return { content: [{ type: "text", text: "ok" }], structuredContent: buildSnapshot() };
    },

    handleMcpMessage() {
      const edits = cards.filter((c) => c.decision === "edit_body").length;
      onAgentEvent({
        toolBadge: `edit_file · ${edits} Minimal Patch(es) Ready`,
        text: {
          en: `Received Paper Arena triage decisions (${revisionStyle === "elsevier_blue" ? "\\textcolor{blue}" : "clean"} mode) and prepared minimal native diffs.`,
          zh: `已收到 Paper Arena 拍板结果（${revisionStyle === "elsevier_blue" ? "Elsevier 标蓝模式" : "纯净正文模式"}），已按 ${edits} 处最小替换准备原生红绿 Diff。`,
        },
      });
      return { isError: false, _meta: { conversationId: "demo-pa-conv" } };
    },

    handleAuxAction(params) {
      const uri = String(params.uri || "");
      onAgentEvent({
        toolBadge: "toggle-aux-pane · .tex Anchor",
        text: {
          en: `Jumped to manuscript anchor: ${uri.replace(/^file:\/\//, "")}`,
          zh: `已跳转至手稿源码锚点：${uri.replace(/^file:\/\//, "")}`,
        },
      });
    },

    reset() {
      mode = "manuscript";
      revisionStyle = "elsevier_blue";
      venueId = "elsevier_eswa";
      reviewerInput = "";
      cards = buildInitialCards();
    },
  };
}
