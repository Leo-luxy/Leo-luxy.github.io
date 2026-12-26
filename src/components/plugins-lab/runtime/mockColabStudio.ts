import type { AgentEventEmitter, PluginRuntimeController } from "./types";

const STAGES = [
  { id: "idle", label: "待命" },
  { id: "preflight", label: "评估待批" },
  { id: "provisioning", label: "申请显卡" },
  { id: "transferring", label: "上传文件" },
  { id: "running", label: "远端运行" },
  { id: "downloading", label: "下载产物" },
  { id: "released", label: "已释放" },
];

export function createColabStudioRuntime(
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  let stage = "running";
  let sessionActive = true;
  let balance = 184.5;
  let tick = 0;
  let transfers = [
    {
      id: "tr-1",
      direction: "upload" as const,
      localPath: "/workspace/lora-qwen/data/sft_train.jsonl",
      remotePath: "/content/work/sft_train.jsonl",
      status: "completed",
      sizeBytes: 18_420_000,
      elapsedMs: 4200,
      startedAt: new Date(Date.now() - 8 * 60_000).toISOString(),
      finishedAt: new Date(Date.now() - 8 * 60_000 + 4200).toISOString(),
    },
    {
      id: "tr-2",
      direction: "download" as const,
      localPath: "/workspace/lora-qwen/outputs/eval_metrics.json",
      remotePath: "/content/work/eval_metrics.json",
      status: "completed",
      sizeBytes: 84_320,
      elapsedMs: 680,
      startedAt: new Date(Date.now() - 2 * 60_000).toISOString(),
      finishedAt: new Date(Date.now() - 2 * 60_000 + 680).toISOString(),
    },
  ];
  let jobs = [
    {
      id: "job_lora_01",
      mode: "async",
      label: "Qwen2.5-7B LoRA SFT (r=16, fp16)",
      sessionName: "lora-qwen-l4",
      status: "running",
      progressPct: 68,
      epoch: "2/3",
      step: "412/606",
      loss: 0.412,
      exitCode: null as number | null,
      elapsedMs: 394_000,
      startedAt: new Date(Date.now() - 394_000).toISOString(),
    },
  ];
  let events = [
    { id: "ev-1", type: "preflight", message: "预检完成：剩余 184.50 CU，L4 / A100 / T4 可用", at: new Date(Date.now() - 10 * 60_000).toISOString() },
    { id: "ev-2", type: "provision_ok", message: "用户批准后创建实例 lora-qwen-l4 (NVIDIA L4 · High-RAM)", at: new Date(Date.now() - 9 * 60_000).toISOString() },
    { id: "ev-3", type: "job_start", message: "启动后台异步任务：Qwen2.5-7B LoRA SFT", at: new Date(Date.now() - 6 * 60_000).toISOString() },
  ];

  const getSnapshot = () => {
    const pct = Math.min(99, 68 + tick * 3);
    const gpuUtil = 84 + ((tick * 5) % 13);
    const memUsed = Math.min(22_400, 17_840 + tick * 210);
    const temp = 66 + (tick % 6);
    const power = 59 + (tick % 9);
    const curLoss = Math.max(0.24, Number((0.412 - tick * 0.018).toFixed(3)));

    const currentJob = jobs[0];
    if (currentJob && currentJob.status === "running") {
      currentJob.progressPct = pct;
      currentJob.loss = curLoss;
      currentJob.epoch = pct >= 90 ? "3/3" : "2/3";
      currentJob.step = `${Math.round((pct / 100) * 606)}/606`;
    }

    const sessions = sessionActive
      ? [
          {
            endpoint: "colab://lora-qwen-l4",
            name: "lora-qwen-l4",
            managedByCli: true,
            accelerator: "L4",
            variant: "GPU",
            machineShape: "HIGHMEM",
            status: "ACTIVE",
            kernelState: "BUSY",
            lastActivity: new Date().toISOString(),
            createdAt: new Date(Date.now() - 9 * 60_000).toISOString(),
            url: "https://colab.research.google.com/",
          },
        ]
      : [];

    const gpuMetricsBySession = sessionActive
      ? {
          "lora-qwen-l4": {
            ok: true,
            sessionName: "lora-qwen-l4",
            endpoint: "colab://lora-qwen-l4",
            accelerator: "L4",
            variant: "GPU",
            machineShape: "HIGHMEM",
            kernelStatus: "BUSY",
            hasGpu: true,
            source: "nvidia-smi",
            gpus: [
              {
                index: 0,
                name: "NVIDIA L4",
                utilizationGpuPct: gpuUtil,
                utilizationMemPct: Math.round((memUsed / 23034) * 100),
                memoryUsedMiB: memUsed,
                memoryTotalMiB: 23034,
                memoryUsedPct: Math.round((memUsed / 23034) * 100),
                temperatureC: temp,
                powerDrawW: power,
                powerLimitW: 72,
                pstate: "P0",
              },
            ],
            processes: [{ pid: 1842, processName: "python3 train_lora.py", usedMemoryMiB: memUsed - 320 }],
            ram: { usedBytes: 24.6 * 1024 ** 3, totalBytes: 53 * 1024 ** 3, usedPct: 46 },
            disk: { usedBytes: 41.2 * 1024 ** 3, totalBytes: 112 * 1024 ** 3, freeBytes: 70.8 * 1024 ** 3, usedPct: 37 },
            collectedAt: new Date().toISOString(),
          },
        }
      : {};

    return {
      workflowStage: stage,
      proposedRequest: sessionActive
        ? null
        : {
            accelerator: "L4",
            reason: "Qwen2.5-7B LoRA SFT 微调（先问后开，待确认）",
            estimatedHours: 0.8,
            estimatedCuPerHour: 1.85,
            updatedAt: new Date().toISOString(),
          },
      account: {
        email: "demo.researcher@gmail.com",
        currentBalance: Number(balance.toFixed(2)),
        consumptionRateHourly: sessionActive ? 1.85 : 0,
        assignmentsCount: sessionActive ? 1 : 0,
        eligibleGpus: ["T4", "L4", "A100"],
        ineligibleGpus: ["H100"],
        eligibleTpus: ["v5e1"],
        fetchedAt: new Date().toISOString(),
      },
      sessions,
      gpuMetricsBySession,
      transfers,
      jobs,
      events,
      stages: STAGES,
      lastPreflightResult: { ok: true },
    };
  };

  return {
    handleMcpTool(name) {
      if (name === "app_get_state") {
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }
      if (name === "app_refresh_preflight") {
        balance = Math.max(0, balance - (sessionActive ? 0.03 : 0));
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }
      if (name === "app_refresh_gpu") {
        tick += 1;
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }
      if (name === "app_tail_job_log") {
        const curLoss = Math.max(0.24, Number((0.412 - tick * 0.018).toFixed(3)));
        const text = [
          "[colab] Connected to NVIDIA L4 (23034 MiB VRAM)",
          "[model] Loading Qwen2.5-7B-Instruct (4-bit NF4 + LoRA r=16)",
          "Epoch 1/3 100%|██████████| 202/202 [02:14<00:00, loss=0.618]",
          `Epoch 2/3  ${Math.min(99, 68 + tick * 3)}%|███████▌  | ${Math.round(((68 + tick * 3) / 100) * 606)}/606 [loss=${curLoss}, lr=1.8e-4]`,
          "[ckpt] Auto-checkpoint ready for colab_download",
        ].join("\n");
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            tail: { text, lineCount: 5 },
            job: jobs[0] || null,
          },
        };
      }
      if (name === "app_stop_session") {
        sessionActive = false;
        stage = "released";
        if (jobs[0]) {
          jobs[0] = { ...jobs[0], status: "completed", exitCode: 0 };
        }
        events = [
          { id: `ev-${Date.now()}`, type: "stop", message: "实例 lora-qwen-l4 已安全释放，计费停止 (0.00 CU/h)", at: new Date().toISOString() },
          ...events,
        ];
        onAgentEvent({
          toolBadge: "colab_session_stop · Released (0.00 CU/h)",
          text: {
            en: "Safely released Colab L4 runtime `lora-qwen-l4`. Billing has stopped immediately.",
            zh: "已安全释放实例 `lora-qwen-l4` 并停止计费（当前耗速 0.00 CU/h）。",
          },
        });
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }
      if (name === "app_clear_finished") {
        transfers = transfers.filter((t) => t.status !== "completed");
        jobs = jobs.filter((j) => j.status === "running");
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }
      return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
    },

    handleMcpMessage() {
      sessionActive = true;
      stage = "running";
      tick = 0;
      jobs = [
        {
          id: `job_lora_${Date.now().toString().slice(-3)}`,
          mode: "async",
          label: "Qwen2.5-7B LoRA SFT (r=16, fp16)",
          sessionName: "lora-qwen-l4",
          status: "running",
          progressPct: 12,
          epoch: "1/3",
          step: "72/606",
          loss: 0.742,
          exitCode: null,
          elapsedMs: 18_000,
          startedAt: new Date().toISOString(),
        },
      ];
      events = [
        { id: `ev-${Date.now()}`, type: "provision_ok", message: "已批准并重新启动实例 lora-qwen-l4 (NVIDIA L4)", at: new Date().toISOString() },
        ...events,
      ];
      onAgentEvent({
        toolBadge: "colab_session_new · L4 Provisioned",
        text: {
          en: "Approval received. Provisioned `lora-qwen-l4` (NVIDIA L4) and started async training.",
          zh: "已收到你的批准，重新启动了 `lora-qwen-l4`（NVIDIA L4）并提交异步 LoRA 微调任务。",
        },
      });
      return {
        isError: false,
        _meta: { conversationId: "demo-colab-conv" },
        pushToolResult: { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() },
      };
    },

    handleAuxAction(params) {
      onAgentEvent({
        toolBadge: "toggle-aux-pane · Local Artifact",
        text: {
          en: `Opened downloaded artifact: ${String(params.uri || "").replace(/^file:\/\//, "")}`,
          zh: `已打开本地回传产物：${String(params.uri || "").replace(/^file:\/\//, "")}`,
        },
      });
    },

    reset() {
      stage = "running";
      sessionActive = true;
      balance = 184.5;
      tick = 0;
    },
  };
}
