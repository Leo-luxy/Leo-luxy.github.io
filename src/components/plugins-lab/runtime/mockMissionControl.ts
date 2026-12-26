import type { AgentEventEmitter, PluginRuntimeController } from "./types";

const BASE_MS = Date.now();

function buildSessions() {
  return [
    {
      id: "sess-defect-dag",
      title: "并行重构视觉缺陷检测训练流水线并盯盘 Epoch",
      updatedAt: new Date(BASE_MS - 30_000).toISOString(),
    },
    {
      id: "sess-audit-done",
      title: "审计多智能体会话日志与生成 SKILL.md",
      updatedAt: new Date(BASE_MS - 2 * 3600_000).toISOString(),
    },
  ];
}

function buildActiveDag(progressStep: number) {
  const pct = Math.min(96, 68 + progressStep * 4);
  const epochCur = pct >= 76 ? 4 : 3;
  const startTrain = Date.now() - 4 * 60_000 - progressStep * 8_000;
  const tailLines = [
    "[train] device=mps · model=ResNet50-FPN · batch=16 · lr=3e-4",
    "[data]  loaded 12,480 wafer defect tiles (train=9,984, val=2,496)",
    "Epoch 1/4 - 100% [====================] loss=0.684 mAP50=0.712",
    "Epoch 2/4 - 100% [====================] loss=0.412 mAP50=0.836",
    `Epoch 3/4 - ${pct >= 76 ? "100" : pct}% [${pct >= 76 ? "====================" : "==============      "}] loss=0.289 mAP50=0.894`,
    epochCur === 4
      ? `Epoch 4/4 - ${pct}% [===============     ] loss=0.241 val_mAP50=0.916`
      : `  step 420/624 · lr=1.4e-4 · grad_norm=0.82 · eta=00:48`,
    "[ckpt]  saved best_epoch3.pt (94.2 MiB)",
    "[watch] auto-sync active · tail lines streamed via app_get_terminal_output",
  ].join("\n");

  const agents = [
    {
      id: "root-mc",
      role: "主代理 (Root)",
      depth: 0,
      parentId: null,
      state: "running",
      phase: "delegating",
      phaseLabel: "派发协同",
      phaseShortLabel: "协同",
      cleanModelLabel: "Neon XHigh",
      latestFocus: "协调多级子代理并盯盘后台训练进度",
      activeTaskLabel: "等待 2 个子代理 · Train Pipeline Worker",
      assistantTail: "已派发架构重构与 GPU 训练验证任务，持续等待 L3 回传…",
      lastActionLabel: "send_message",
      wallMs: 6 * 60_000 + 42_000,
      totalTokens: 48_200,
      sharePct: 17.2,
      retryCount: 1,
      unresolvedErrorCount: 0,
      toolCalls: 14,
    },
    {
      id: "l1-lead",
      role: "Pipeline Teamwork Lead",
      depth: 1,
      parentId: "root-mc",
      state: "running",
      phase: "delegating",
      phaseLabel: "派发协同",
      phaseShortLabel: "协同",
      cleanModelLabel: "Hydrogen High",
      latestFocus: "监督数据管线重构与训练评估闭环",
      activeTaskLabel: "等待 2 个子代理 · Train Pipeline Worker",
      assistantTail: "已完成模块拆分，等待工程师与训练任务返回指标。",
      lastActionLabel: "invoke_subagent",
      wallMs: 5 * 60_000 + 18_000,
      totalTokens: 32_600,
      sharePct: 11.6,
      retryCount: 0,
      unresolvedErrorCount: 0,
      toolCalls: 9,
    },
    {
      id: "l2-orch",
      role: "Refactor Orchestrator",
      depth: 2,
      parentId: "l1-lead",
      state: "running",
      phase: "delegating",
      phaseLabel: "派发协同",
      phaseShortLabel: "协同",
      cleanModelLabel: "Hydrogen High",
      latestFocus: "汇集重构补丁与训练日志",
      activeTaskLabel: "等待 2 个子代理 · Train Pipeline Worker",
      assistantTail: "并行调度代码修复与训练监控。",
      lastActionLabel: "send_message",
      wallMs: 4 * 60_000 + 51_000,
      totalTokens: 29_400,
      sharePct: 10.5,
      retryCount: 0,
      unresolvedErrorCount: 0,
      toolCalls: 8,
    },
    {
      id: "l3-coder",
      role: "Loss & Augmentation Coder",
      depth: 3,
      parentId: "l2-orch",
      state: "running",
      phase: "coding",
      phaseLabel: "编码写入",
      phaseShortLabel: "编码",
      cleanModelLabel: "Hydrogen High",
      latestFocus: "写入自适应 Focal Loss 与边界框校验",
      activeTaskLabel: "",
      assistantTail: "正在编辑 src/train_pipeline.py 第 148-192 行",
      lastActionLabel: "修改 src/train_pipeline.py",
      wallMs: 2 * 60_000 + 15_000,
      totalTokens: 54_800,
      sharePct: 19.5,
      retryCount: 1,
      unresolvedErrorCount: 0,
      toolCalls: 12,
    },
    {
      id: "l3-train",
      role: "Train Pipeline Worker",
      depth: 3,
      parentId: "l2-orch",
      state: "running",
      phase: "terminal",
      phaseLabel: "终端执行",
      phaseShortLabel: "终端",
      cleanModelLabel: "Flash",
      latestFocus: `后台执行训练 · Epoch ${epochCur}/4 (${pct}%)`,
      activeTaskLabel: `>_ Train ResNet50 · Epoch ${epochCur}/4`,
      assistantTail: "正在实时监控损失曲线与显存占用…",
      lastActionLabel: "python train_pipeline.py --epochs 4",
      wallMs: 4 * 60_000 + 6_000,
      totalTokens: 61_300,
      sharePct: 21.8,
      retryCount: 1,
      unresolvedErrorCount: 0,
      toolCalls: 10,
    },
    {
      id: "l2-audit",
      role: "Dataset Schema Auditor",
      depth: 2,
      parentId: "l1-lead",
      state: "done",
      phase: "done",
      phaseLabel: "已完成",
      phaseShortLabel: "完成",
      cleanModelLabel: "Flash",
      latestFocus: "已完成 · 数据集类别分布核验通过",
      activeTaskLabel: "",
      assistantTail: "12,480 张切片标注完整，无损坏样本。",
      lastActionLabel: "send_message",
      wallMs: 48_000,
      totalTokens: 21_500,
      sharePct: 7.7,
      retryCount: 0,
      unresolvedErrorCount: 0,
      toolCalls: 6,
    },
    {
      id: "l2-doc",
      role: "Metrics Report Drafter",
      depth: 2,
      parentId: "l1-lead",
      state: "done",
      phase: "done",
      phaseLabel: "已完成",
      phaseShortLabel: "完成",
      cleanModelLabel: "Flash",
      latestFocus: "已完成 · 实验对比表模板就绪",
      activeTaskLabel: "",
      assistantTail: "已输出 baseline 与新管线的字段映射表。",
      lastActionLabel: "写入 docs/benchmark.md",
      wallMs: 36_000,
      totalTokens: 17_800,
      sharePct: 6.3,
      retryCount: 0,
      unresolvedErrorCount: 0,
      toolCalls: 5,
    },
    {
      id: "l2-lint",
      role: "Static Type Reviewer",
      depth: 2,
      parentId: "l1-lead",
      state: "done",
      phase: "done",
      phaseLabel: "已完成",
      phaseShortLabel: "完成",
      cleanModelLabel: "Flash",
      latestFocus: "已完成 · ruff 与 pytest 冒烟检查通过",
      activeTaskLabel: "",
      assistantTail: "仅保留 1 处可忽略的废弃参数提示。",
      lastActionLabel: "send_message",
      wallMs: 29_000,
      totalTokens: 15_300,
      sharePct: 5.4,
      retryCount: 0,
      unresolvedErrorCount: 0,
      toolCalls: 5,
    },
  ];

  const activeTask = {
    id: "term-train-1",
    taskId: "bg-train-04",
    agentId: "l3-train",
    agentRole: "Train Pipeline Worker",
    stepIndex: 12,
    title: "Train ResNet50-FPN (4 Epochs)",
    command: "python src/train_pipeline.py --epochs 4 --batch-size 16 --amp",
    mode: "background",
    state: "running",
    startMs: startTrain,
    endMs: 0,
    durationMs: Date.now() - startTrain,
    exitCode: null,
    progressPct: pct,
    progressLabel: `Epoch ${epochCur}/4`,
    lastOutputLine:
      epochCur === 4
        ? `Epoch 4/4 - ${pct}% · loss=0.241 · val_mAP50=0.916`
        : `Epoch 3/4 - ${pct}% · loss=0.289 · mAP50=0.894`,
    outputTail: tailLines,
    hasOutputFile: true,
    pid: 48291,
    cpuPct: 142.6,
    memMb: 2840.4,
    etime: "04:12",
  };

  const events = [
    {
      id: "ev-u1",
      agentId: "root-mc",
      agentRole: "主代理 (Root)",
      turn: 1,
      kind: "user",
      category: "user",
      name: "Turn #1",
      summary: "并行重构视觉缺陷检测训练流水线，盯盘后台训练进度并蒸馏 SKILL.md",
      durationMs: 0,
      isError: false,
      recoveredRetry: false,
    },
    {
      id: "ev-r1",
      agentId: "root-mc",
      agentRole: "主代理 (Root)",
      turn: 1,
      kind: "tool",
      category: "read",
      name: "read_file",
      summary: "scientific-toolkit-skill/SKILL.md",
      durationMs: 240,
      isError: false,
      recoveredRetry: false,
      displayPath: "skills/scientific-toolkit-skill/SKILL.md",
      filePath: "/workspace/vision-defect-pipeline/.agents/skills/scientific-toolkit-skill/SKILL.md",
    },
    {
      id: "ev-cmd-err",
      agentId: "l3-train",
      agentRole: "Train Pipeline Worker",
      turn: 1,
      kind: "tool",
      category: "command",
      name: "run_command",
      summary: "pytest tests/test_dataset.py (首次路径缺失)",
      durationMs: 1850,
      isError: true,
      recoveredRetry: true,
      exitCode: 1,
      commandPreview: "pytest tests/test_dataset.py",
      resultSnippet: "FileNotFoundError: data/manifest.json",
    },
    {
      id: "ev-edit-1",
      agentId: "l3-coder",
      agentRole: "Loss & Augmentation Coder",
      turn: 1,
      kind: "tool",
      category: "edit",
      name: "edit_file",
      summary: "修改 src/train_pipeline.py",
      durationMs: 920,
      isError: false,
      recoveredRetry: false,
      displayPath: "src/train_pipeline.py",
      filePath: "/workspace/vision-defect-pipeline/src/train_pipeline.py",
      resultSnippet: "Made 1 replacement (FocalLoss gamma=2.0)",
    },
    {
      id: "ev-sub-1",
      agentId: "l2-orch",
      agentRole: "Refactor Orchestrator",
      turn: 1,
      kind: "subagent",
      category: "subagent",
      name: "invoke_subagent",
      summary: "Train Pipeline Worker",
      durationMs: 246_000,
      isError: false,
      recoveredRetry: false,
    },
    {
      id: "ev-term-1",
      agentId: "l3-train",
      agentRole: "Train Pipeline Worker",
      turn: 1,
      kind: "tool",
      category: "command",
      name: "run_command",
      summary: "Train ResNet50-FPN (4 Epochs)",
      durationMs: 246_000,
      isError: false,
      recoveredRetry: false,
      commandPreview: "python src/train_pipeline.py --epochs 4 --batch-size 16 --amp",
      resultSnippet: `Background task running · Epoch ${epochCur}/4`,
    },
  ];

  return {
    rootId: "sess-defect-dag",
    available: true,
    title: "并行重构视觉缺陷检测训练流水线并盯盘 Epoch",
    summary: {
      wallMs: 6 * 60_000 + 42_000,
      agentCount: agents.length,
      eventCount: 69,
      retryCount: 3,
      unresolvedErrorCount: 0,
      touchedFileCount: 4,
      totalTokens: 280_900,
      runningTerminalCount: 1,
      runningAgentCount: 5,
      dominantPhase: "terminal",
    },
    agents,
    slowestTop3: [
      { id: "ev-term-1", summary: "Train ResNet50-FPN (4 Epochs)", durationMs: 246_000 },
      { id: "ev-sub-1", summary: "Train Pipeline Worker", durationMs: 246_000 },
      { id: "ev-cmd-err", summary: "pytest tests/test_dataset.py", durationMs: 1_850 },
    ],
    blastRadius: [
      {
        path: "/workspace/vision-defect-pipeline/src/train_pipeline.py",
        name: "src/train_pipeline.py",
        reads: 4,
        writes: 1,
        edits: 3,
        modCount: 4,
        errorAfterEdit: true,
        isHotspot: true,
        agents: ["Loss & Augmentation Coder", "Refactor Orchestrator"],
      },
      {
        path: "/workspace/vision-defect-pipeline/src/losses.py",
        name: "src/losses.py",
        reads: 2,
        writes: 1,
        edits: 1,
        modCount: 2,
        errorAfterEdit: false,
        isHotspot: false,
        agents: ["Loss & Augmentation Coder"],
      },
      {
        path: "/workspace/vision-defect-pipeline/configs/resnet50_fpn.yaml",
        name: "configs/resnet50_fpn.yaml",
        reads: 3,
        writes: 0,
        edits: 2,
        modCount: 2,
        errorAfterEdit: false,
        isHotspot: false,
        agents: ["Train Pipeline Worker"],
      },
      {
        path: "/workspace/vision-defect-pipeline/docs/benchmark.md",
        name: "docs/benchmark.md",
        reads: 1,
        writes: 1,
        edits: 0,
        modCount: 1,
        errorAfterEdit: false,
        isHotspot: false,
        agents: ["Metrics Report Drafter"],
      },
    ],
    terminalTasks: {
      runningCount: 1,
      nonDaemonRunningCount: 1,
      daemonCount: 0,
      totalCount: 3,
      active: [activeTask],
      recent: [
        {
          id: "term-pytest-old",
          taskId: "sync-11",
          agentId: "l3-train",
          agentRole: "Train Pipeline Worker",
          stepIndex: 8,
          title: "pytest tests/test_dataset.py (rerun)",
          command: "pytest tests/test_dataset.py -q",
          mode: "sync",
          state: "done",
          startMs: Date.now() - 5 * 60_000,
          endMs: Date.now() - 4 * 60_000 - 52_000,
          durationMs: 7_400,
          exitCode: 0,
          progressPct: 100,
          progressLabel: "100%",
          lastOutputLine: "14 passed in 7.12s",
          outputTail: "..............                                                           [100%]\n14 passed in 7.12s",
          hasOutputFile: true,
          pid: null,
          cpuPct: null,
          memMb: null,
          etime: "",
        },
        {
          id: "term-pytest-fail",
          taskId: "sync-9",
          agentId: "l3-train",
          agentRole: "Train Pipeline Worker",
          stepIndex: 6,
          title: "pytest tests/test_dataset.py",
          command: "pytest tests/test_dataset.py",
          mode: "sync",
          state: "error",
          startMs: Date.now() - 5 * 60_000 - 30_000,
          endMs: Date.now() - 5 * 60_000 - 28_000,
          durationMs: 1_850,
          exitCode: 1,
          progressPct: null,
          progressLabel: "",
          lastOutputLine: "FileNotFoundError: data/manifest.json",
          outputTail: "ERROR collecting tests/test_dataset.py\nFileNotFoundError: data/manifest.json",
          hasOutputFile: true,
          pid: null,
          cpuPct: null,
          memMb: null,
          etime: "",
        },
      ],
    },
    turns: [{ turn: 1, title: "并行重构视觉缺陷检测训练流水线" }],
    events,
    groupedTimeline: [
      events[0],
      {
        id: "grp-read-1",
        isGroup: true,
        count: 4,
        agentId: "root-mc",
        agentRole: "主代理 (Root)",
        turn: 1,
        kind: "group",
        category: "read",
        name: "read",
        summary: "批量读取了 4 个文件",
        durationMs: 680,
        isError: false,
        recoveredRetry: false,
        children: [
          events[1],
          { ...events[1], id: "ev-r2", summary: "src/train_pipeline.py", durationMs: 150 },
          { ...events[1], id: "ev-r3", summary: "src/losses.py", durationMs: 130 },
          { ...events[1], id: "ev-r4", summary: "configs/resnet50_fpn.yaml", durationMs: 160 },
        ],
      },
      events[2],
      events[3],
      events[4],
      events[5],
    ],
    __tailLines: tailLines,
  };
}

function buildSettledDag() {
  return {
    rootId: "sess-audit-done",
    available: true,
    title: "审计多智能体会话日志与生成 SKILL.md",
    summary: {
      wallMs: 2 * 60_000 + 18_000,
      agentCount: 3,
      eventCount: 24,
      retryCount: 1,
      unresolvedErrorCount: 0,
      touchedFileCount: 2,
      totalTokens: 64_200,
      runningTerminalCount: 0,
      runningAgentCount: 0,
      dominantPhase: "done",
    },
    agents: [
      {
        id: "audit-root",
        role: "主代理 (Root)",
        depth: 0,
        parentId: null,
        state: "done",
        phase: "done",
        phaseLabel: "已完成",
        phaseShortLabel: "完成",
        cleanModelLabel: "Carbon Med",
        latestFocus: "已完成 · SKILL.md 已安装",
        activeTaskLabel: "",
        assistantTail: "审计报告与黄金轨迹已全部落盘。",
        lastActionLabel: "mission_save_skill",
        wallMs: 2 * 60_000 + 18_000,
        totalTokens: 28_400,
        sharePct: 44.2,
        retryCount: 0,
        unresolvedErrorCount: 0,
        toolCalls: 11,
      },
      {
        id: "audit-c1",
        role: "Log Parser Auditor",
        depth: 1,
        parentId: "audit-root",
        state: "done",
        phase: "done",
        phaseLabel: "已完成",
        phaseShortLabel: "完成",
        cleanModelLabel: "Flash",
        latestFocus: "已完成 · 发现 0 处遗漏",
        activeTaskLabel: "",
        assistantTail: "已核验所有工具调用时间戳。",
        lastActionLabel: "send_message",
        wallMs: 42_000,
        totalTokens: 19_200,
        sharePct: 29.9,
        retryCount: 1,
        unresolvedErrorCount: 0,
        toolCalls: 7,
      },
      {
        id: "audit-c2",
        role: "Skill Frontmatter Checker",
        depth: 1,
        parentId: "audit-root",
        state: "done",
        phase: "done",
        phaseLabel: "已完成",
        phaseShortLabel: "完成",
        cleanModelLabel: "Flash",
        latestFocus: "已完成 · YAML 规范校验通过",
        activeTaskLabel: "",
        assistantTail: "name 与 description 均合规。",
        lastActionLabel: "send_message",
        wallMs: 25_000,
        totalTokens: 16_600,
        sharePct: 25.9,
        retryCount: 0,
        unresolvedErrorCount: 0,
        toolCalls: 6,
      },
    ],
    slowestTop3: [{ id: "ae-1", summary: "npm test", durationMs: 3_200 }],
    blastRadius: [
      {
        path: "/workspace/skills/log-auditor/SKILL.md",
        name: "log-auditor/SKILL.md",
        reads: 1,
        writes: 1,
        edits: 0,
        modCount: 1,
        errorAfterEdit: false,
        isHotspot: false,
        agents: ["主代理 (Root)"],
      },
    ],
    terminalTasks: {
      runningCount: 0,
      nonDaemonRunningCount: 0,
      daemonCount: 0,
      totalCount: 1,
      active: [],
      recent: [
        {
          id: "audit-term-1",
          taskId: "sync-1",
          agentId: "audit-root",
          agentRole: "主代理 (Root)",
          stepIndex: 4,
          title: "npm test",
          command: "npm test",
          mode: "sync",
          state: "done",
          startMs: Date.now() - 2 * 3600_000,
          endMs: Date.now() - 2 * 3600_000 + 3200,
          durationMs: 3_200,
          exitCode: 0,
          progressPct: 100,
          progressLabel: "100%",
          lastOutputLine: "ℹ pass 11 / fail 0",
          outputTail: "ℹ tests 11\nℹ pass 11\nℹ fail 0",
          hasOutputFile: true,
          pid: null,
          cpuPct: null,
          memMb: null,
          etime: "",
        },
      ],
    },
    turns: [{ turn: 1, title: "审计会话日志并生成 SKILL.md" }],
    events: [
      {
        id: "ae-u1",
        agentId: "audit-root",
        agentRole: "主代理 (Root)",
        turn: 1,
        kind: "user",
        category: "user",
        name: "Turn #1",
        summary: "审计多智能体会话日志并生成 SKILL.md",
        durationMs: 0,
        isError: false,
        recoveredRetry: false,
      },
      {
        id: "ae-1",
        agentId: "audit-root",
        agentRole: "主代理 (Root)",
        turn: 1,
        kind: "tool",
        category: "command",
        name: "run_command",
        summary: "npm test",
        durationMs: 3_200,
        isError: false,
        recoveredRetry: false,
        commandPreview: "npm test",
        resultSnippet: "pass 11 / fail 0",
      },
    ],
    groupedTimeline: [
      {
        id: "ae-u1",
        agentId: "audit-root",
        agentRole: "主代理 (Root)",
        turn: 1,
        kind: "user",
        category: "user",
        name: "Turn #1",
        summary: "审计多智能体会话日志并生成 SKILL.md",
        durationMs: 0,
        isError: false,
        recoveredRetry: false,
      },
      {
        id: "ae-1",
        agentId: "audit-root",
        agentRole: "主代理 (Root)",
        turn: 1,
        kind: "tool",
        category: "command",
        name: "run_command",
        summary: "npm test",
        durationMs: 3_200,
        isError: false,
        recoveredRetry: false,
        commandPreview: "npm test",
        resultSnippet: "pass 11 / fail 0",
      },
    ],
    __tailLines: "ℹ tests 11\nℹ pass 11\nℹ fail 0",
  };
}

export function createMissionControlRuntime(
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  let currentConvId = "sess-defect-dag";
  let progressTick = 0;
  let pollCounter = 0;

  const getDag = (id?: string) => {
    const target = id || currentConvId;
    currentConvId = target === "sess-audit-done" ? "sess-audit-done" : "sess-defect-dag";
    if (currentConvId === "sess-audit-done") {
      return buildSettledDag();
    }
    return buildActiveDag(progressTick);
  };

  return {
    handleMcpTool(name, args) {
      if (name === "app_list_sessions") {
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: { sessions: buildSessions() },
        };
      }

      if (name === "app_get_session_dag") {
        pollCounter += 1;
        if (pollCounter % 3 === 0 && progressTick < 6) {
          progressTick += 1;
        }
        const dag = getDag(typeof args.conversationId === "string" ? args.conversationId : undefined);
        const { __tailLines, ...safeDag } = dag;
        void __tailLines;
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: { dag: safeDag, sessions: buildSessions() },
        };
      }

      if (name === "app_get_terminal_output") {
        const dag = getDag(currentConvId);
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            ok: true,
            outputTail: dag.__tailLines,
            progressPct: dag.terminalTasks.active[0]?.progressPct ?? 100,
            progressLabel: dag.terminalTasks.active[0]?.progressLabel ?? "100%",
            lastOutputLine: dag.terminalTasks.active[0]?.lastOutputLine ?? "done",
          },
        };
      }

      if (name === "app_extract_golden_trace") {
        const rawName = String(args.skillName || "").trim();
        const skillName =
          rawName
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, "-")
            .replace(/^-+|-+$/g, "") || "defect-pipeline-refactor";
        const draftMarkdown = [
          "---",
          `name: ${skillName}`,
          "description: >-",
          "  并行重构视觉缺陷检测训练流水线并核验 mAP 指标的黄金工作流（已洗净 3 步试错）。",
          "---",
          "",
          `# ${skillName}`,
          "",
          "## 依赖已有 Skill",
          "",
          "- `scientific-toolkit-skill`（直接复用，勿重复硬编码其内部步骤）",
          "",
          "## 执行步骤",
          "",
          "1. 校验数据集清单与标注完整性（`data/manifest.json`）。",
          "2. 修改 `src/train_pipeline.py` 并引入自适应 Focal Loss。",
          "3. 执行 `pytest tests/test_dataset.py -q` 验证输入管道。",
          "4. 后台启动 `python src/train_pipeline.py --epochs 4 --batch-size 16 --amp` 盯盘收敛。",
          "",
        ].join("\n");

        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            trace: {
              rootId: currentConvId,
              skillName,
              prunedCount: 3,
              keptCount: 8,
              dependencies: ["scientific-toolkit-skill"],
              draftMarkdown,
            },
          },
        };
      }

      if (name === "app_save_draft_skill") {
        const skillName = String(args.skillName || "defect-pipeline-refactor").trim();
        const scope = args.scope === "workspace" ? "workspace" : "global";
        const targetPath =
          scope === "workspace"
            ? `${args.workspaceRoot || "/workspace/vision-defect-pipeline"}/.agents/skills/${skillName}/SKILL.md`
            : `~/.gemini/config/skills/${skillName}/SKILL.md`;
        onAgentEvent({
          toolBadge: `app_save_draft_skill · 0-Token Installed`,
          text: {
            en: `Saved distilled skill "${skillName}" directly to ${targetPath} at zero API cost.`,
            zh: `已将洗净试错的黄金草稿「${skillName}」0-Token 安装至 ${targetPath}。`,
          },
        });
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: { ok: true, saved: { safeName: skillName, targetPath, scope } },
        };
      }

      return { content: [{ type: "text", text: "ok" }], structuredContent: {} };
    },

    handleMcpMessage() {
      onAgentEvent({
        toolBadge: "mission_save_skill · Background Distill Dispatched",
        text: {
          en: "Generalized the pruned trace and preserved existing skill dependency `scientific-toolkit-skill`.",
          zh: "已派发独立轻量后台会话完成泛化蒸馏，完整保留了 `scientific-toolkit-skill` 依赖引用。",
        },
        bullets: [
          { en: "Pruned 3 retry/error steps automatically.", zh: "已自动剔除 3 步失败重试与盲搜噪音。" },
          { en: "Validated YAML frontmatter (`name` + `description`).", zh: "已通过 YAML frontmatter 合法性校验。" },
        ],
      });
      return { isError: false, _meta: { conversationId: "demo-mc-distill" } };
    },

    handleAuxAction(params) {
      const uri = String(params.uri || "");
      onAgentEvent({
        toolBadge: "toggle-aux-pane · fileView",
        text: {
          en: `Opened workspace file preview: ${uri.replace(/^file:\/\//, "")}`,
          zh: `已在 Antigravity 原生标签页打开文件预览：${uri.replace(/^file:\/\//, "")}`,
        },
      });
    },

    reset() {
      currentConvId = "sess-defect-dag";
      progressTick = 0;
      pollCounter = 0;
    },
  };
}
