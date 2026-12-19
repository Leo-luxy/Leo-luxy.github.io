"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Cpu,
  HardDrive,
  Play,
  RefreshCw,
  Square,
  Thermometer,
  Zap,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface ColabStudioDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

type GpuSpec = {
  id: "L4" | "A100";
  label: string;
  rate: number;
  vramTotal: number;
  vramUsed: number;
  coreUtil: number;
  memUtil: number;
  temp: number;
  powerUsed: number;
  powerMax: number;
  ramTotal: number;
  ramUsed: number;
  diskTotal: number;
  diskUsed: number;
  etaHours: number;
};

const GPU_SPECS: Record<"L4" | "A100", GpuSpec> = {
  L4: {
    id: "L4",
    label: "L4 High-RAM",
    rate: 4.82,
    vramTotal: 22.49,
    vramUsed: 17.84,
    coreUtil: 94,
    memUtil: 76,
    temp: 67,
    powerUsed: 66,
    powerMax: 72,
    ramTotal: 53.0,
    ramUsed: 18.4,
    diskTotal: 201.2,
    diskUsed: 42.6,
    etaHours: 0.75,
  },
  A100: {
    id: "A100",
    label: "A100-SXM4 80G",
    rate: 13.08,
    vramTotal: 79.64,
    vramUsed: 54.2,
    coreUtil: 98,
    memUtil: 84,
    temp: 71,
    powerUsed: 342,
    powerMax: 400,
    ramTotal: 83.5,
    ramUsed: 29.1,
    diskTotal: 235.7,
    diskUsed: 48.3,
    etaHours: 0.35,
  },
};

const STAGES: { key: number; label: LocalizedText }[] = [
  { key: 1, label: { en: "1. Idle", zh: "1. 待命" } },
  { key: 2, label: { en: "2. Approval", zh: "2. 评估待批" } },
  { key: 3, label: { en: "3. Provision", zh: "3. 申请显卡" } },
  { key: 4, label: { en: "4. Upload", zh: "4. 上传文件" } },
  { key: 5, label: { en: "5. Running", zh: "5. 远端运行" } },
  { key: 6, label: { en: "6. Download", zh: "6. 下载产物" } },
  { key: 7, label: { en: "7. Stopped", zh: "7. 已释放" } },
];

export function ColabStudioDemo({ simTheme, onAgentEvent }: ColabStudioDemoProps) {
  const { locale, t } = useLocale();
  const p = getSimPalette(simTheme);
  const [selectedGpu, setSelectedGpu] = useState<"L4" | "A100">("L4");
  const [stage, setStage] = useState<number>(2);
  const [cuBalance, setCuBalance] = useState<number>(184.5);
  const [activeTab, setActiveTab] = useState<"transfers" | "jobs" | "timeline">("jobs");
  const [confirmStop, setConfirmStop] = useState(false);
  const [stepProgress, setStepProgress] = useState(70);
  const [errorReported, setErrorReported] = useState(false);
  const timersRef = useRef<number[]>([]);

  const spec = GPU_SPECS[selectedGpu];
  const isRunning = stage >= 3 && stage <= 6;
  const currentBurn = stage >= 3 && stage <= 6 ? spec.rate : 0;
  const remainingHours = currentBurn > 0 ? (cuBalance / currentBurn).toFixed(1) : null;

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const handleLaunch = () => {
    if (isRunning) return;
    clearTimers();
    setConfirmStop(false);
    setErrorReported(false);
    setStage(3);
    setActiveTab("jobs");
    setStepProgress(12);

    onAgentEvent({
      toolBadge: `colab_session_new · ${spec.label} (${spec.rate} CU/h)`,
      text: {
        en: `User approved ${spec.label}. Stepping through provisioning, upload, and LoRA training:`,
        zh: `已收到授权，正在按官方 CLI 申请 ${spec.label}（${spec.rate} CU/h）并推进 7 阶段生命周期：`,
      },
      bullets: [
        {
          en: "3-tier telemetry switched to concurrent SSH nvidia-smi while kernel is BUSY.",
          zh: "三层显存探针已就绪，内核 BUSY 期间将并发通过 colab ssh nvidia-smi 采集状态。",
        },
      ],
    });

    const t1 = window.setTimeout(() => {
      setStage(4);
      setStepProgress(28);
    }, 850);
    const t2 = window.setTimeout(() => {
      setStage(5);
      setStepProgress(70);
      setCuBalance((prev) => Number(Math.max(0, prev - 0.12).toFixed(2)));
    }, 1750);
    timersRef.current.push(t1, t2);
    dispatchToast(locale === "zh" ? `已启动 ${spec.label} 演示实例` : `Launched ${spec.label} demo VM`);
  };

  const handleStopConfirmed = () => {
    clearTimers();
    setStage(7);
    setConfirmStop(false);
    setStepProgress(0);
    onAgentEvent({
      toolBadge: "colab_session_stop · 0 active VMs · 0.00 CU/h",
      text: {
        en: "Cloud instance terminated and billing stopped immediately.",
        zh: "云端实例已安全销毁释放，当前计费耗速已归零（0.00 CU/h）。",
      },
    });
    dispatchToast(locale === "zh" ? "实例已停机释放，耗速归零" : "VM terminated — burn rate 0.00 CU/h");
  };

  const handleReportError = () => {
    setErrorReported(true);
    onAgentEvent({
      toolBadge: "colab_job_status · Zero-shot eval failed (OOM)",
      text: {
        en: "Received bounded 256KB tail log from Zero-shot verification job:",
        zh: "已收到「Zero-shot 验证脚本」回传的有界报错日志（256KB 安全截断）：",
      },
      bullets: [
        {
          en: "RuntimeError: CUDA out of memory on batch_size=32. Recommend lowering batch_size=8 with bf16.",
          zh: "检测到 batch_size=32 触发显存上限，建议将验证批次降为 8 并开启 bf16 推理。",
        },
      ],
    });
    dispatchToast(locale === "zh" ? "已将报错日志回传给中间 Agent 对话" : "Error log forwarded to Agent chat");
  };

  const handleRefreshTelemetry = () => {
    setStepProgress((v) => (v >= 96 ? 70 : v + 6));
    dispatchToast(locale === "zh" ? "已模拟刷新 nvidia-smi 显存快照" : "Refreshed nvidia-smi telemetry");
  };

  const vramPct = Math.round((spec.vramUsed / spec.vramTotal) * 100);
  const ramPct = Math.round((spec.ramUsed / spec.ramTotal) * 100);
  const diskPct = Math.round((spec.diskUsed / spec.diskTotal) * 100);

  return (
    <div
      className={`space-y-3 rounded-xl border p-3 transition-all ${p.elevatedBg} ${
        isRunning ? "plugin-glow-frame border-orange-500/40" : ""
      }`}
    >
      {/* 顶部标题栏与 CU 操作 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-600 text-[11px] font-bold text-white shadow-sm">
            CO
          </span>
          <div>
            <div className="text-xs font-semibold">
              {locale === "zh" ? "Colab Studio · 云端算力与显卡控制台" : "Colab Studio · Cloud GPU Console"}
            </div>
            <div className={`text-[10px] ${p.muted}`}>
              al***@example.com · {locale === "zh" ? "官方 CLI 合规通道" : "Official CLI channel"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRefreshTelemetry}
            className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[10px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-3 w-3" />
            <span>{locale === "zh" ? "刷新遥测" : "Refresh"}</span>
          </button>
          {isRunning && !confirmStop && (
            <button
              type="button"
              onClick={() => setConfirmStop(true)}
              className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-[10px] font-semibold text-amber-600 dark:text-amber-300 hover:bg-amber-500/25"
            >
              <Square className="h-2.5 w-2.5 fill-current" />
              <span>{locale === "zh" ? "停机释放" : "Stop VM"}</span>
            </button>
          )}
        </div>
      </div>

      {/* 停机二次确认 */}
      {confirmStop && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px]">
          <span className="flex items-center gap-1.5 font-medium text-rose-600 dark:text-rose-300">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            {locale === "zh"
              ? `确认销毁 ${spec.label} 实例？请先确认产物已下载。`
              : `Terminate ${spec.label} now? Confirm outputs are downloaded.`}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmStop(false)}
              className={`rounded px-2 py-0.5 text-[10px] border ${p.pillIdle}`}
            >
              {locale === "zh" ? "取消" : "Cancel"}
            </button>
            <button
              type="button"
              onClick={handleStopConfirmed}
              className="rounded bg-rose-600 px-2.5 py-0.5 text-[10px] font-semibold text-white hover:bg-rose-500"
            >
              {locale === "zh" ? "确认销毁并归零" : "Confirm Stop"}
            </button>
          </div>
        </div>
      )}

      {/* 4 格核心指标卡 */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className={`rounded-lg border p-2 ${p.cardBg}`}>
          <div className={`text-[9.5px] ${p.muted}`}>
            {locale === "zh" ? "剩余 Compute Units" : "Remaining CU"}
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold">{cuBalance.toFixed(2)}</div>
          <div className={`text-[9px] ${p.muted}`}>{locale === "zh" ? "官方余额" : "Official"}</div>
        </div>
        <div className={`rounded-lg border p-2 ${p.cardBg}`}>
          <div className={`text-[9.5px] ${p.muted}`}>
            {locale === "zh" ? "当前耗速 / 续航" : "Burn Rate"}
          </div>
          <div
            className={`mt-0.5 font-mono text-sm font-bold ${
              currentBurn > 0 ? "text-amber-500" : ""
            }`}
          >
            {currentBurn.toFixed(2)} CU/h
          </div>
          <div className={`text-[9px] ${p.muted}`}>
            {remainingHours
              ? locale === "zh"
                ? `约 ${remainingHours} 小时`
                : `~${remainingHours}h left`
              : locale === "zh"
                ? "未在计费"
                : "Not billing"}
          </div>
        </div>
        <div className={`rounded-lg border p-2 ${p.cardBg}`}>
          <div className={`text-[9.5px] ${p.muted}`}>
            {locale === "zh" ? "活跃实例" : "Active VMs"}
          </div>
          <div className="mt-0.5 font-mono text-sm font-bold">
            {isRunning ? 1 : 0} {locale === "zh" ? "个" : ""}
          </div>
          <div className={`text-[9px] ${p.muted}`}>
            {isRunning
              ? locale === "zh"
                ? "计费进行中"
                : "Billing active"
              : locale === "zh"
                ? "当前 0 计费"
                : "0 billing"}
          </div>
        </div>
        <div className={`rounded-lg border p-2 ${p.cardBg}`}>
          <div className={`text-[9.5px] ${p.muted}`}>
            {locale === "zh" ? "账号可用 GPU" : "Eligible GPUs"}
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-bold">T4 / L4 / A100</div>
          <div className={`text-[9px] ${p.muted}`}>TPU: v5e1</div>
        </div>
      </div>

      {/* 7 阶段算力生命周期 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold">
            {locale === "zh" ? "算力生命周期" : "Compute Lifecycle"}
          </span>
          <span
            className={`rounded-full border px-2 py-0.5 text-[9.5px] font-medium ${
              isRunning
                ? "border-sky-500/40 bg-sky-500/15 text-sky-500"
                : stage === 7
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-500"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-500"
            }`}
          >
            {t(STAGES[Math.max(0, stage - 1)].label).replace(/^\d+\.\s*/, "")}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1 sm:grid-cols-7">
          {STAGES.map((st) => {
            const done = st.key < stage;
            const current = st.key === stage;
            return (
              <div
                key={st.key}
                className={`rounded border px-1 py-1 text-center text-[9px] font-medium transition-colors ${
                  current
                    ? "border-sky-500/60 bg-sky-500/20 text-sky-600 dark:text-sky-300"
                    : done
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                      : p.isDark
                        ? "border-slate-700/70 bg-slate-900/40 text-slate-500"
                        : "border-slate-200 bg-white text-slate-400"
                }`}
              >
                {t(st.label)}
              </div>
            );
          })}
        </div>

        {/* 先问后开卡型切换与审批区 */}
        {!isRunning && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  {locale === "zh" ? "先问后开卡型：" : "Preflight GPU:"}
                </span>
                {(["L4", "A100"] as const).map((gpu) => (
                  <button
                    key={gpu}
                    type="button"
                    onClick={() => setSelectedGpu(gpu)}
                    className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                      selectedGpu === gpu
                        ? "border-orange-500 bg-orange-500 text-white"
                        : p.pillIdle
                    }`}
                  >
                    {GPU_SPECS[gpu].label} · {GPU_SPECS[gpu].rate} CU/h
                  </button>
                ))}
              </div>
              <div className={`text-[10px] ${p.muted}`}>
                {locale === "zh"
                  ? `预计耗时 ${spec.etaHours}h · 约 ${(spec.etaHours * spec.rate).toFixed(2)} CU · 用途：/workspace/lora-qwen 微调`
                  : `Est. ${spec.etaHours}h · ~${(spec.etaHours * spec.rate).toFixed(2)} CU · /workspace/lora-qwen SFT`}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLaunch}
              className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-[10.5px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>{locale === "zh" ? "同意并启动实例" : "Approve & Launch"}</span>
            </button>
          </div>
        )}
      </div>

      {/* 活跃实例 VRAM / 温度 / 功耗 / 进程表 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[11px] font-semibold">
              {isRunning ? `train-lora-${selectedGpu.toLowerCase()}` : locale === "zh" ? "待机状态" : "Idle State"}
            </span>
            {isRunning && (
              <>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[9.5px] font-semibold text-sky-500">
                  {spec.label}
                </span>
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9.5px] font-semibold text-amber-600 dark:text-amber-300">
                  {stage === 5 ? "BUSY" : "WARMING"}
                </span>
              </>
            )}
          </div>
          <span className={`font-mono text-[9.5px] ${p.muted}`}>
            {isRunning ? "ssh_nvidia_smi" : "0 CU/h"}
          </span>
        </div>

        {isRunning ? (
          <div className="space-y-2">
            <div>
              <div className="mb-1 flex items-center justify-between text-[10px]">
                <span className="font-semibold">
                  GPU 0: NVIDIA {spec.id} · VRAM
                </span>
                <span className="font-mono">
                  {spec.vramUsed} / {spec.vramTotal} GiB ({vramPct}%)
                </span>
              </div>
              <div className={`h-2 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
                  style={{ width: `${vramPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              <div className={`rounded border px-2 py-1.5 ${p.elevatedBg}`}>
                <div className={`flex items-center gap-1 text-[9px] ${p.muted}`}>
                  <Cpu className="h-2.5 w-2.5" />
                  <span>{locale === "zh" ? "核心利用" : "Core"}</span>
                </div>
                <div className="font-mono text-xs font-bold">{spec.coreUtil}%</div>
              </div>
              <div className={`rounded border px-2 py-1.5 ${p.elevatedBg}`}>
                <div className={`text-[9px] ${p.muted}`}>
                  {locale === "zh" ? "显存带宽" : "Mem BW"}
                </div>
                <div className="font-mono text-xs font-bold">{spec.memUtil}%</div>
              </div>
              <div className={`rounded border px-2 py-1.5 ${p.elevatedBg}`}>
                <div className={`flex items-center gap-1 text-[9px] ${p.muted}`}>
                  <Thermometer className="h-2.5 w-2.5" />
                  <span>{locale === "zh" ? "温度" : "Temp"}</span>
                </div>
                <div className="font-mono text-xs font-bold">{spec.temp}°C</div>
              </div>
              <div className={`rounded border px-2 py-1.5 ${p.elevatedBg}`}>
                <div className={`flex items-center gap-1 text-[9px] ${p.muted}`}>
                  <Zap className="h-2.5 w-2.5" />
                  <span>{locale === "zh" ? "功耗" : "Power"}</span>
                </div>
                <div className="font-mono text-xs font-bold">
                  {spec.powerUsed}W/{spec.powerMax}W
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              <div>
                <div className={`mb-0.5 flex justify-between text-[9.5px] ${p.muted}`}>
                  <span>RAM</span>
                  <span className="font-mono">
                    {spec.ramUsed}/{spec.ramTotal} GiB ({ramPct}%)
                  </span>
                </div>
                <div className={`h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${ramPct}%` }} />
                </div>
              </div>
              <div>
                <div className={`mb-0.5 flex justify-between text-[9.5px] ${p.muted}`}>
                  <span className="flex items-center gap-1">
                    <HardDrive className="h-2.5 w-2.5" /> /content
                  </span>
                  <span className="font-mono">
                    {spec.diskUsed}/{spec.diskTotal} GiB ({diskPct}%)
                  </span>
                </div>
                <div className={`h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${diskPct}%` }} />
                </div>
              </div>
            </div>

            {/* nvidia-smi 进程表 */}
            <div className={`overflow-hidden rounded border text-[10px] ${p.elevatedBg}`}>
              <div className={`grid grid-cols-12 border-b px-2 py-1 font-semibold ${p.divider} ${p.muted}`}>
                <span className="col-span-2">PID</span>
                <span className="col-span-7">{locale === "zh" ? "进程名" : "Process"}</span>
                <span className="col-span-3 text-right">{locale === "zh" ? "显存占用" : "VRAM"}</span>
              </div>
              <div className="grid grid-cols-12 px-2 py-1 font-mono">
                <span className="col-span-2">4182</span>
                <span className="col-span-7 truncate">python3 train_lora.py</span>
                <span className="col-span-3 text-right">{(spec.vramUsed - 0.42).toFixed(2)} GiB</span>
              </div>
              <div className={`grid grid-cols-12 border-t px-2 py-1 font-mono ${p.divider}`}>
                <span className="col-span-2">4209</span>
                <span className="col-span-7 truncate">tensorboard --port 6006</span>
                <span className="col-span-3 text-right">428 MiB</span>
              </div>
            </div>
          </div>
        ) : (
          <div className={`rounded border border-dashed py-4 text-center text-[10.5px] ${p.divider} ${p.muted}`}>
            {stage === 7
              ? locale === "zh"
                ? "实例已安全销毁（0 运行中，0.00 CU/h）。可重新选择 L4/A100 演示启动。"
                : "VM terminated (0.00 CU/h). Select L4/A100 above to relaunch the demo."
              : locale === "zh"
                ? "当前无计费实例。点击上方「同意并启动实例」体验 7 阶段与真实遥测。"
                : "No billing VM yet. Click Approve & Launch above to trigger live telemetry."}
          </div>
        )}
      </div>

      {/* 底部选项卡：传输队列 / 运行与日志 / 时间线 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          {[
            { id: "transfers" as const, label: locale === "zh" ? "传输队列 (2)" : "Transfers (2)" },
            { id: "jobs" as const, label: locale === "zh" ? "运行与日志 (2)" : "Jobs & Logs (2)" },
            { id: "timeline" as const, label: locale === "zh" ? "时间线 (3)" : "Timeline (3)" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-sky-500/50 bg-sky-500/15 text-sky-600 dark:text-sky-300"
                  : p.pillIdle
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "transfers" && (
          <div className="space-y-1.5 text-[10px]">
            <div className={`flex items-center justify-between rounded border px-2 py-1.5 ${p.elevatedBg}`}>
              <span className="font-mono">↑ /workspace/lora-qwen/train_lora.py</span>
              <span className="text-emerald-500 font-semibold">100% · 4.2 KB</span>
            </div>
            <div className={`flex items-center justify-between rounded border px-2 py-1.5 ${p.elevatedBg}`}>
              <span className="font-mono">↑ dataset_tokenized_12k.parquet</span>
              <span className="text-emerald-500 font-semibold">100% · 38.4 MB</span>
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="space-y-2">
            <div className={`rounded border p-2 ${p.elevatedBg} ${isRunning ? "border-sky-500/50" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-1 text-[10px]">
                <span className="font-semibold">LoRA SFT (Qwen2.5-7B)</span>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 font-mono text-[9.5px] text-sky-500">
                  Epoch 2/3 · Step 420/600 · {stepProgress}% · Loss 0.412
                </span>
              </div>
              <div className={`mt-1.5 h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-500 transition-all duration-500 ${
                    isRunning ? "plugin-shimmer-bar" : ""
                  }`}
                  style={{ width: `${Math.max(stepProgress, isRunning ? 15 : 0)}%` }}
                />
              </div>
            </div>

            <div className={`flex flex-wrap items-center justify-between gap-2 rounded border border-rose-500/35 bg-rose-500/10 px-2 py-1.5 text-[10px]`}>
              <span className="font-medium text-rose-600 dark:text-rose-300">
                {locale === "zh" ? "Zero-shot 验证脚本 · failed (OOM)" : "Zero-shot eval · failed (OOM)"}
              </span>
              <button
                type="button"
                onClick={handleReportError}
                className="inline-flex items-center gap-1 rounded bg-rose-600 px-2 py-0.5 text-[9.5px] font-semibold text-white hover:bg-rose-500"
              >
                <ArrowUpRight className="h-3 w-3" />
                <span>
                  {errorReported
                    ? locale === "zh"
                      ? "已回传 Agent"
                      : "Sent to Agent"
                    : locale === "zh"
                      ? "回传报错给 Agent"
                      : "Send Error to Agent"}
                </span>
              </button>
            </div>

            <pre className="lab-scroll max-h-28 overflow-auto rounded-lg bg-[#0b1120] p-2 font-mono text-[9.5px] leading-relaxed text-slate-300">
{`[12:04:11] Loading Qwen2.5-7B-Instruct in bf16 (LoRA r=16, alpha=32)...
[12:04:28] Dataset tokenized: 12,480 train / 800 eval samples
[12:05:14] Epoch 1/3 | Step 120/600 | loss=0.842 | lr=1.8e-4 | 1.92 it/s
[12:09:58] Epoch 2/3 | Step 420/600 | loss=0.412 | VRAM ${spec.vramUsed} GiB
[12:10:02] Saving checkpoint -> /content/outputs/ckpt-420 ... done (1.4s)`}
            </pre>
          </div>
        )}

        {activeTab === "timeline" && (
          <div className={`space-y-1 text-[10px] ${p.subtle}`}>
            <div className="flex justify-between font-mono">
              <span>21:25:47 · colab_preflight</span>
              <span className="text-emerald-500">184.50 CU OK</span>
            </div>
            <div className="flex justify-between font-mono">
              <span>21:26:01 · upload train_lora.py</span>
              <span className="text-emerald-500">atomic</span>
            </div>
            <div className="flex justify-between font-mono">
              <span>21:26:08 · ssh nvidia-smi</span>
              <span className="text-sky-500">{isRunning ? "active" : "standby"}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
