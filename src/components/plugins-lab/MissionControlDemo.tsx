"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  FileCode2,
  GitFork,
  Layers,
  Sparkles,
  Terminal,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Wand2,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface MissionControlDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

type ViewMode = "dag" | "tree";
type DrawerTab = "terminal" | "timeline" | "files" | "distill";

const RUNNING_AGENTS = [
  {
    id: "ag-coder",
    role: "Code Patch Author",
    model: "Hydrogen Med",
    phase: { en: "Coding", zh: "编码" },
    focus: { en: "edit trainer.py", zh: "修改 trainer.py" },
    share: "12.2%",
    time: "5m36s",
    color: "#10b981",
  },
  {
    id: "ag-runner",
    role: "Training Job Runner",
    model: "Hydrogen Med",
    phase: { en: "Terminal", zh: "终端" },
    focus: { en: "Epoch 3/4 · 72%", zh: "Epoch 3/4 · 72%" },
    share: "9.1%",
    time: "1m36s",
    color: "#f59e0b",
  },
  {
    id: "ag-research",
    role: "Baseline Auditor",
    model: "Hydrogen Med",
    phase: { en: "Research", zh: "调研" },
    focus: { en: "SOTA benchmark", zh: "检索基线口径" },
    share: "6.0%",
    time: "5m36s",
    color: "#0ea5e9",
  },
];

const DONE_AGENTS = [
  { id: "ag-verify", role: "Config Schema Verifier", file: "configs/train.yaml", share: "7.1%", time: "4m21s" },
  { id: "ag-split", role: "Dataset Split Checker", file: "data/splits.json", share: "4.6%", time: "3m34s" },
  { id: "ag-metrics", role: "Metrics Sanity Guard", file: "src/metrics.py", share: "4.1%", time: "3m09s" },
];

const SHIMMER_LEGEND = [
  { label: { en: "Thinking", zh: "思考" }, color: "#a855f7" },
  { label: { en: "Research", zh: "调研" }, color: "#0ea5e9" },
  { label: { en: "Coding", zh: "编码" }, color: "#10b981" },
  { label: { en: "Terminal", zh: "终端" }, color: "#f59e0b" },
  { label: { en: "Delegate", zh: "协同" }, color: "#ec4899" },
  { label: { en: "Done 0ms", zh: "完成静止" }, color: "#64748b" },
];

const TIMELINE_BARS = [
  { label: "invoke_subagent ×6 (async)", span: "96.0s", widthPct: 100, color: "#6366f1", retry: false },
  { label: "edit_file trainer.py (AMP + LR)", span: "14.5s", widthPct: 48, color: "#10b981", retry: false },
  { label: "pytest dataloader (recovered)", span: "8.1s", widthPct: 32, color: "#f59e0b", retry: true },
  { label: "read_file ×3 (configs & skills)", span: "7.2s", widthPct: 26, color: "#0ea5e9", retry: false },
];

const HOTSPOT_FILES = [
  { path: "vision-qa/src/trainer.py", edits: 4, reads: 5, hot: true },
  { path: "configs/train.yaml", edits: 2, reads: 3, hot: false },
  { path: "vision-qa/src/metrics.py", edits: 1, reads: 2, hot: false },
];

const SKILL_DRAFT = `---
name: vision-qa-pipeline
description: Reproducible vision defect training, validation & benchmark flow.
---
## Dependencies
- scientific-toolkit-skill (reuse directly)

## Golden Steps (2 failed retries pruned)
1. Validate <WORKSPACE_ROOT>/configs/train.yaml & lock seed
2. Apply AMP + cosine LR patch to src/trainer.py
3. Run multi-epoch trainer and monitor val_f1`;

export function MissionControlDemo({ simTheme, onAgentEvent }: MissionControlDemoProps) {
  const { locale, t } = useLocale();
  const p = getSimPalette(simTheme);
  const [viewMode, setViewMode] = useState<ViewMode>("dag");
  const [foldDone, setFoldDone] = useState(false);
  const [showShimmerLegend, setShowShimmerLegend] = useState(false);
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("terminal");
  const [expandLog, setExpandLog] = useState(false);

  const handleToggleFold = () => {
    const next = !foldDone;
    setFoldDone(next);
    dispatchToast(
      locale === "zh"
        ? next
          ? "已将 3 个已完成子代理折叠为汇总胶囊"
          : "已展开全部 7 个父子代理节点"
        : next
          ? "Collapsed 3 completed subagents into a summary pill"
          : "Expanded all 7 agent nodes"
    );
  };

  const handleDistillInstall = (mode: "direct" | "background") => {
    dispatchToast(
      locale === "zh"
        ? mode === "direct"
          ? "已 0-Token 写入 SKILL.md（演示）"
          : "已派发后台零污染泛化任务（演示）"
        : mode === "direct"
          ? "SKILL.md written via 0-Token save (sandbox)"
          : "Dispatched background generalization job (sandbox)"
    );
    onAgentEvent({
      toolBadge:
        mode === "direct"
          ? "mission_save_skill · 0-Token · ~/.gemini/config/skills/vision-qa-pipeline"
          : "mission_save_skill · background generalization queued",
      text: {
        en:
          mode === "direct"
            ? "Saved clean retry-free SKILL.md (pruned 2 failed retries, preserved scientific-toolkit-skill dependency)."
            : "Dispatched clean golden trace to an isolated background agent for cross-project parameterization.",
        zh:
          mode === "direct"
            ? "已完成 0-Token 落盘标准 SKILL.md（自动剔除 2 次试错，完整保留 scientific-toolkit-skill 依赖）。"
            : "已将去试错黄金轨迹派发给后台独立代理，执行路径参数化与泛化校验。",
      },
    });
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 顶栏汇总指标 */}
      <div className={`rounded-xl border p-3 ${p.cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-500 text-[10px] font-bold text-white">
              MC
            </span>
            <span className="truncate">
              {locale === "zh" ? "重构视觉缺陷检测训练流水线并蒸馏 SKILL.md" : "Vision Defect Pipeline & SKILL.md Distill"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            {locale === "zh" ? "实时" : "Live"}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px]">
          <span className={`rounded-md border px-2 py-0.5 ${p.elevatedBg}`}>
            {locale === "zh" ? "集群 7 代理" : "7 Agents"}
          </span>
          <span className={`rounded-md border px-2 py-0.5 ${p.elevatedBg}`}>280.9K Tokens</span>
          <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-500">
            0 API Cost
          </span>
          <span className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 text-amber-500">
            {locale === "zh" ? "后台 1 运行中" : "1 BG Running"}
          </span>
        </div>
      </div>

      {/* 拓扑工具条 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("dag")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
              viewMode === "dag"
                ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                : p.pillIdle
            }`}
          >
            <GitFork className="h-3 w-3" />
            <span>{locale === "zh" ? "拓扑" : "DAG"}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("tree")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
              viewMode === "tree"
                ? "border-indigo-500/50 bg-indigo-500/15 text-indigo-400"
                : p.pillIdle
            }`}
          >
            <Layers className="h-3 w-3" />
            <span>{locale === "zh" ? "层级树" : "Tree"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowShimmerLegend((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
              showShimmerLegend
                ? "border-violet-500/50 bg-violet-500/15 text-violet-400"
                : p.pillIdle
            }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>{locale === "zh" ? "流光" : "Phases"}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleFold}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold transition-colors ${
            foldDone
              ? "border-sky-500/50 bg-sky-500/15 text-sky-400"
              : p.pillIdle
          }`}
        >
          <span>
            {foldDone
              ? locale === "zh"
                ? "展开已完成 (3)"
                : "Expand Done (3)"
              : locale === "zh"
                ? "折叠已完成 (3)"
                : "Fold Done (3)"}
          </span>
        </button>
      </div>

      {/* 6 态流光图例 */}
      {showShimmerLegend && (
        <div className={`flex flex-wrap gap-1.5 rounded-xl border p-2 ${p.elevatedBg}`}>
          {SHIMMER_LEGEND.map((item) => (
            <span
              key={item.color}
              className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium ${p.divider}`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{t(item.label)}</span>
            </span>
          ))}
        </div>
      )}

      {/* 主视图：DAG 拓扑 / 层级树 */}
      <div className={`rounded-xl border p-3 ${p.elevatedBg}`}>
        {viewMode === "dag" ? (
          <div className="space-y-3">
            {/* Root Node */}
            <div className="mx-auto max-w-[260px] rounded-xl border border-violet-500/50 bg-violet-500/10 p-2.5">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-violet-400">
                  {locale === "zh" ? "主代理 (Root)" : "Root Orchestrator"}
                </span>
                <span className={`font-mono ${p.muted}`}>Neon High · 65.6%</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[10.5px]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-violet-400" />
                <span>{locale === "zh" ? "协同 3 个并行子代理推进…" : "Coordinating 3 parallel subagents…"}</span>
              </div>
            </div>

            {/* 运行中子代理（3 列） */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {RUNNING_AGENTS.map((ag) => (
                <div
                  key={ag.id}
                  className="rounded-xl border p-2 transition-all"
                  style={{
                    borderColor: `${ag.color}70`,
                    backgroundColor: `${ag.color}14`,
                  }}
                >
                  <div className="flex items-center justify-between gap-1 text-[9.5px]">
                    <span className="truncate font-bold">{ag.role}</span>
                    <span className={`shrink-0 font-mono ${p.muted}`}>{ag.share}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[10px]">
                    <span
                      className="h-1.5 w-1.5 animate-pulse rounded-full"
                      style={{ backgroundColor: ag.color }}
                    />
                    <span className="font-semibold" style={{ color: ag.color }}>
                      {t(ag.phase)}
                    </span>
                    <span className={`truncate ${p.muted}`}>{t(ag.focus)}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* 已完成子代理（支持显著折叠为胶囊） */}
            {foldDone ? (
              <button
                type="button"
                onClick={handleToggleFold}
                className={`mx-auto flex w-full max-w-[260px] items-center justify-between rounded-xl border border-dashed px-3 py-2 text-[10.5px] font-medium transition-colors hover:border-sky-400 ${p.cardBg}`}
              >
                <span className="inline-flex items-center gap-1.5 text-emerald-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {locale === "zh" ? "已折叠 3 个已完成子代理" : "3 completed subagents folded"}
                  </span>
                </span>
                <span className="text-sky-400">{locale === "zh" ? "展开" : "Show"}</span>
              </button>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {DONE_AGENTS.map((ag) => (
                  <div key={ag.id} className={`rounded-xl border p-2 opacity-85 ${p.cardBg}`}>
                    <div className="flex items-center justify-between gap-1 text-[9.5px]">
                      <span className="truncate font-semibold">{ag.role}</span>
                      <span className={`shrink-0 font-mono ${p.muted}`}>{ag.share}</span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-1 text-[10px] text-emerald-500">
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      <span className={`truncate ${p.muted}`}>{ag.file}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1.5 font-mono text-[10.5px]">
            <div className="flex items-center justify-between rounded-lg border border-violet-500/40 bg-violet-500/10 px-2.5 py-1.5">
              <span>├─ Root Orchestrator (Neon High)</span>
              <span className="text-violet-400">65.6% · 184.2K</span>
            </div>
            {RUNNING_AGENTS.map((ag) => (
              <div
                key={ag.id}
                className={`ml-4 flex items-center justify-between rounded-lg border px-2.5 py-1 ${p.cardBg}`}
              >
                <span className="truncate">├─ {ag.role}</span>
                <span style={{ color: ag.color }}>{ag.share} · {t(ag.phase)}</span>
              </div>
            ))}
            {!foldDone &&
              DONE_AGENTS.map((ag) => (
                <div
                  key={ag.id}
                  className={`ml-4 flex items-center justify-between rounded-lg border px-2.5 py-1 opacity-75 ${p.cardBg}`}
                >
                  <span className="truncate">└─ {ag.role}</span>
                  <span className="text-emerald-500">{ag.share} · 0ms</span>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* 底部 4 标签抽屉 */}
      <div className={`rounded-xl border ${p.cardBg}`}>
        <div className={`flex flex-wrap gap-1 border-b px-2 py-1.5 ${p.divider}`}>
          {[
            { id: "terminal" as const, icon: Terminal, label: { en: "Terminal (1/4)", zh: "终端 (1/4)" } },
            { id: "timeline" as const, icon: Clock, label: { en: "Timeline", zh: "时序" } },
            { id: "files" as const, icon: FileCode2, label: { en: "Files (3)", zh: "文件 (3)" } },
            { id: "distill" as const, icon: Wand2, label: { en: "Distill", zh: "蒸馏" } },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = drawerTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDrawerTab(tab.id)}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition-colors ${
                  active
                    ? "bg-indigo-500/20 text-indigo-400"
                    : `${p.muted} hover:opacity-100`
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{t(tab.label)}</span>
              </button>
            );
          })}
        </div>

        <div className="p-2.5">
          {drawerTab === "terminal" && (
            <div className="space-y-2">
              <div className={`rounded-lg border p-2 ${p.elevatedBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
                  <span className="font-semibold text-amber-500">
                    Epoch 3/4 · 72% · val_f1=0.934
                  </span>
                  <span className={`font-mono text-[9.5px] ${p.muted}`}>
                    PID 48216 · 94.2% · 4120MB
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-500/20">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-indigo-500 to-sky-400" />
                </div>
                <button
                  type="button"
                  onClick={() => setExpandLog((v) => !v)}
                  className="mt-2 inline-flex items-center gap-1 text-[10px] font-medium text-sky-400 hover:underline"
                >
                  {expandLog ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                  <span>
                    {expandLog
                      ? locale === "zh"
                        ? "收起深色实时日志"
                        : "Hide live log tail"
                      : locale === "zh"
                        ? "展开深色实时日志"
                        : "Expand live log tail"}
                  </span>
                </button>
                {expandLog && (
                  <pre className="mt-1.5 overflow-x-auto rounded-md bg-[#090e1a] p-2 font-mono text-[9.5px] leading-relaxed text-emerald-300">
{`[01:53:48] Epoch 1/4 | 30% | loss=0.712 | lr=1.5e-4
[01:54:55] Epoch 2/4 | 53% | loss=0.468 | lr=1.2e-4
[01:56:02] Epoch 3/4 | 72% | loss=0.341 | val_f1=0.934 BEST`}
                  </pre>
                )}
              </div>
            </div>
          )}

          {drawerTab === "timeline" && (
            <div className="space-y-1.5">
              {TIMELINE_BARS.map((bar) => (
                <div key={bar.label} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="inline-flex items-center gap-1">
                      <span className="truncate font-mono">{bar.label}</span>
                      {bar.retry && (
                        <span className="rounded bg-amber-500/20 px-1 text-[8.5px] text-amber-400">
                          {locale === "zh" ? "自愈重试" : "retry"}
                        </span>
                      )}
                    </span>
                    <span className={`font-mono ${p.muted}`}>{bar.span}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-slate-500/15">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${bar.widthPct}%`, backgroundColor: bar.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {drawerTab === "files" && (
            <div className="space-y-1.5">
              {HOTSPOT_FILES.map((f) => (
                <div
                  key={f.path}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-[10px] ${
                    f.hot ? "border-rose-500/40 bg-rose-500/10" : p.elevatedBg
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    {f.hot && <AlertTriangle className="h-3 w-3 shrink-0 text-rose-400" />}
                    <span className="truncate">{f.path}</span>
                  </span>
                  <span className={`shrink-0 ${p.muted}`}>
                    R{f.reads} · E{f.edits}
                  </span>
                </div>
              ))}
            </div>
          )}

          {drawerTab === "distill" && (
            <div className="space-y-2">
              <pre className="overflow-x-auto rounded-lg bg-[#090e1a] p-2.5 font-mono text-[9.5px] leading-relaxed text-slate-200">
                {SKILL_DRAFT}
              </pre>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleDistillInstall("direct")}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[10.5px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  {locale === "zh" ? "0-Token 直接安装" : "0-Token Direct Save"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDistillInstall("background")}
                  className={`rounded-lg border px-3 py-1.5 text-[10.5px] font-semibold transition-colors hover:border-indigo-400 ${p.elevatedBg}`}
                >
                  {locale === "zh" ? "派发后台零污染泛化" : "Background Generalize"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
