"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Copy,
  RefreshCw,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface QuotaMonitorDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

const HEATMAP_MONTHS: {
  key: string;
  label: string;
  activeDays: string;
  cells: number[];
}[] = [
  {
    key: "2026-10",
    label: "2026-10",
    activeDays: "22/31",
    cells: [
      1, 2, 0, 1, 3, 2, 1,
      0, 2, 3, 4, 2, 1, 0,
      2, 1, 3, 2, 4, 3, 1,
      1, 0, 2, 3, 1, 2, 2,
      3, 2, 1,
    ],
  },
  {
    key: "2026-11",
    label: "2026-11",
    activeDays: "28/30",
    cells: [
      2, 3, 1, 4, 3, 2, 2,
      1, 3, 4, 2, 3, 4, 1,
      3, 2, 4, 4, 3, 2, 0,
      2, 4, 3, 2, 3, 4, 2,
      3, 1,
    ],
  },
  {
    key: "2026-12",
    label: "2026-12",
    activeDays: "18/19",
    cells: [
      2, 1, 3, 2, 4, 3, 2,
      3, 4, 3, 2, 4, 4, 3,
      2, 4, 3, 4, 3,
    ],
  },
];

const TREND_15D = [18, 26, 22, 35, 31, 42, 38, 56, 48, 62, 71, 66, 84, 79, 92];

function QuotaRing({ pct, color }: { pct: number; color: string }) {
  const r = 13;
  const c = 2 * Math.PI * r;
  const dash = (pct / 100) * c;
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" className="shrink-0 -rotate-90">
      <circle cx="17" cy="17" r={r} fill="none" stroke="rgba(148,163,184,0.25)" strokeWidth="3.5" />
      <circle
        cx="17"
        cy="17"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3.5"
        strokeDasharray={`${dash} ${c}`}
        strokeLinecap="round"
      />
    </svg>
  );
}

const MODELS_MERGED = [
  { name: "Gemini 4 Neon", tiers: "Low · Medium · High · XHigh", pct: 88, tag: "Default", reset: "3h 23m" },
  { name: "Gemini 4 Carbon", tiers: "Low · High", pct: 88, tag: "", reset: "3h 23m" },
  { name: "Gemini 4 Hydrogen", tiers: "Low · Medium · High", pct: 88, tag: "Fast", reset: "3h 23m" },
  { name: "Gemini 3.8 Flash", tiers: "Low · High", pct: 95, tag: "", reset: "3h 58m" },
  { name: "Gemini 4 Argon", tiers: "High", pct: 94, tag: "Deep", reset: "5d 23h" },
  { name: "Claude Opus 5.5", tiers: "High", pct: 64, tag: "", reset: "2h 14m" },
];

const MODELS_EXPANDED = [
  { name: "Gemini 4 Neon (High)", tiers: "Thinking High", pct: 88, tag: "Active", reset: "3h 23m" },
  { name: "Gemini 4 Neon (Medium)", tiers: "Thinking Med", pct: 88, tag: "", reset: "3h 23m" },
  { name: "Gemini 4 Neon (Low)", tiers: "Thinking Low", pct: 88, tag: "", reset: "3h 23m" },
  { name: "Gemini 4 Hydrogen (Medium)", tiers: "Fast Relay", pct: 88, tag: "Relay", reset: "3h 23m" },
  { name: "Gemini 3.8 Flash (Low)", tiers: "Tool Exec", pct: 95, tag: "", reset: "3h 58m" },
  { name: "Claude Opus 5.5 (High)", tiers: "Reasoning", pct: 64, tag: "", reset: "2h 14m" },
  { name: "Claude Sonnet 5.5 (High)", tiers: "Weekly", pct: 52, tag: "", reset: "4d 22h" },
];

export function QuotaMonitorDemo({ simTheme, onAgentEvent }: QuotaMonitorDemoProps) {
  const { locale } = useLocale();
  const p = getSimPalette(simTheme);

  const [view, setView] = useState<"overview" | "models">("overview");
  const [mergeTiers, setMergeTiers] = useState(true);
  const [telemetryOpen, setTelemetryOpen] = useState(true);
  const [monthIdx, setMonthIdx] = useState(2); // 默认 2026-12
  const [flowLogsOpen, setFlowLogsOpen] = useState(false);

  const currentMonth = HEATMAP_MONTHS[monthIdx];
  const modelsList = mergeTiers ? MODELS_MERGED : MODELS_EXPANDED;

  const copyCommand = async (cmd: string, label: string, notifyAgent?: boolean) => {
    try {
      await navigator.clipboard.writeText(cmd);
    } catch {
      // 忽略剪贴板权限拒绝
    }
    dispatchToast(label);
    if (notifyAgent) {
      onAgentEvent({
        toolBadge: `clipboard · ${label}`,
        text: {
          en: `Copied command ready to run or verify: \`${cmd}\``,
          zh: `已复制命令至剪贴板，可直接发送核对或停机：\`${cmd}\``,
        },
      });
    }
  };

  const heatColor = (lvl: number) => {
    if (lvl === 0) return p.isDark ? "bg-slate-800/80" : "bg-slate-200/80";
    if (lvl === 1) return p.isDark ? "bg-emerald-950" : "bg-emerald-200";
    if (lvl === 2) return p.isDark ? "bg-emerald-800" : "bg-emerald-400";
    if (lvl === 3) return "bg-emerald-500";
    return "bg-emerald-400";
  };

  return (
    <div className={`space-y-3 rounded-xl border p-3 ${p.elevatedBg}`}>
      {/* 顶部账号与视图切换 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 px-2 py-1 text-[10px] font-bold text-white">
            Pro
          </span>
          <div>
            <div className="text-xs font-semibold">Alex Chen</div>
            <div className={`font-mono text-[10px] ${p.muted}`}>al***@example.com</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <div className={`flex rounded-md border p-0.5 ${p.cardBg}`}>
            <button
              type="button"
              onClick={() => setView("overview")}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                view === "overview" ? "bg-blue-600 text-white" : p.muted
              }`}
            >
              {locale === "zh" ? "限额概览" : "Overview"}
            </button>
            <button
              type="button"
              onClick={() => setView("models")}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                view === "models" ? "bg-blue-600 text-white" : p.muted
              }`}
            >
              {locale === "zh" ? "模型明细" : "Models"}
            </button>
          </div>
          <button
            type="button"
            onClick={() =>
              dispatchToast(locale === "zh" ? "已刷新本地 Language Server 快照" : "Synced local LS snapshot")
            }
            className={`rounded-md border p-1.5 ${p.pillIdle}`}
            aria-label="Refresh telemetry"
          >
            <RefreshCw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* 顶部遥测卡与展开/收起按钮 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="font-semibold">Gemini 4 Neon (High)</span>
            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9.5px] font-medium text-indigo-500 dark:text-indigo-300">
              {locale === "zh" ? "混合 · Hydrogen / Neon / Flash" : "Hybrid · H/N/F"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTelemetryOpen((v) => !v)}
            className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[9.5px] font-semibold ${p.pillIdle}`}
          >
            <span>{locale === "zh" ? (telemetryOpen ? "收起遥测" : "当前对话遥测") : telemetryOpen ? "Hide Telemetry" : "Telemetry"}</span>
            {telemetryOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        </div>

        {/* 3 核心数值卡 */}
        <div className="grid grid-cols-3 gap-1.5">
          <div className={`rounded-md border p-2 ${p.elevatedBg}`}>
            <div className="flex items-center justify-between text-[9px]">
              <span className={p.muted}>{locale === "zh" ? "上下文占用" : "Context"}</span>
              <span className={`font-mono ${p.muted}`}>512K</span>
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-rose-500">77%</div>
            <div className={`mt-1 h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
              <div className="h-full rounded-full bg-rose-500" style={{ width: "77%" }} />
            </div>
            <div className={`mt-1 font-mono text-[8.5px] ${p.muted}`}>395.6K / 512K</div>
          </div>

          <div className={`rounded-md border p-2 ${p.elevatedBg}`}>
            <div className={`text-[9px] ${p.muted}`}>{locale === "zh" ? "缓存命中" : "Cache Hit"}</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-emerald-500">91.4%</div>
            <div className={`mt-1 h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
              <div className="h-full rounded-full bg-emerald-500" style={{ width: "91.4%" }} />
            </div>
            <div className={`mt-1 font-mono text-[8.5px] ${p.muted}`}>361.1K hit</div>
          </div>

          <div className={`rounded-md border p-2 ${p.elevatedBg}`}>
            <div className={`text-[9px] ${p.muted}`}>{locale === "zh" ? "Token 速度" : "Speed"}</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-sky-500">86.4 t/s</div>
            <div className={`mt-1 h-1.5 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
              <div className="h-full rounded-full bg-sky-500" style={{ width: "72%" }} />
            </div>
            <div className={`mt-1 font-mono text-[8.5px] ${p.muted}`}>Hook · 47.7s</div>
          </div>
        </div>

        {/* ≥75% /compact 预警 */}
        <div className="mt-2 rounded-md border border-rose-500/35 bg-rose-500/10 px-2.5 py-1.5 text-[10px] text-rose-600 dark:text-rose-300">
          {locale === "zh"
            ? "上下文占用已达 77% (395.6K / 512K)，接近自动压缩阈值，建议运行 /compact。"
            : "Context at 77% (395.6K / 512K). Consider running /compact soon."}
        </div>

        {/* 展开后的官方 512K 三段式构成 + 15 日趋势 + 跨月翻页热力图 */}
        {telemetryOpen && (
          <div className={`mt-2.5 space-y-2.5 border-t pt-2.5 ${p.divider}`}>
            <div>
              <div className="mb-1 flex items-center justify-between text-[10px]">
                <span className="font-semibold">
                  {locale === "zh" ? "上下文窗口构成（官方 512K 对齐）" : "Context Breakdown (512K Official)"}
                </span>
                <span className="font-mono text-[9.5px] text-emerald-500">395.6K / 512K</span>
              </div>
              <div className={`flex h-2 w-full overflow-hidden rounded-full ${p.isDark ? "bg-slate-800" : "bg-slate-200"}`}>
                <div className="h-full bg-amber-500" style={{ width: "10.2%" }} title="Instructions & Tools 52K" />
                <div className="h-full bg-rose-500" style={{ width: "67.1%" }} title="Conversation 343.6K" />
                <div className="h-full bg-slate-400/40" style={{ width: "22.7%" }} title="Free 116.4K" />
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  {locale === "zh" ? "指令与工具 52K" : "Tools 52K"}
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  {locale === "zh" ? "对话历史 343.6K" : "History 343.6K"}
                </span>
                <span className={`inline-flex items-center gap-1 ${p.muted}`}>
                  <span className="h-2 w-2 rounded-full bg-slate-400/60" />
                  {locale === "zh" ? "可用 116.4K" : "Free 116.4K"}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1 font-mono text-[8.5px]">
                {[
                  locale === "zh" ? "系统提示词 14.2K" : "Sys Prompt 14.2K",
                  locale === "zh" ? "系统工具 16.8K" : "Sys Tools 16.8K",
                  "MCP 9.4K",
                  locale === "zh" ? "规则文件 5.2K" : "Rules 5.2K",
                  locale === "zh" ? "技能定义 6.4K" : "Skills 6.4K",
                ].map((chip) => (
                  <span
                    key={chip}
                    className={`rounded-full border px-1.5 py-0.5 ${p.elevatedBg} ${p.muted}`}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* 15 日趋势 + 跨月翻页热力图 */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <div className={`rounded-lg border p-2 sm:col-span-7 ${p.elevatedBg}`}>
                <div className="mb-1 flex items-center justify-between text-[9.5px]">
                  <span className="font-semibold">
                    {locale === "zh" ? "近 15 天 Token 趋势" : "15-Day Token Trend"}
                  </span>
                  <span className="font-mono text-sky-500">1,037.5M</span>
                </div>
                <div className="flex h-16 items-end gap-1 pt-2">
                  {TREND_15D.map((v, i) => (
                    <div key={i} className="flex h-full flex-1 flex-col justify-end">
                      <div
                        className="w-full rounded-t-sm bg-emerald-500/80"
                        style={{ height: `${Math.round(v * 0.55)}%` }}
                      />
                      <div
                        className="w-full bg-sky-500/85"
                        style={{ height: `${Math.round(v * 0.35)}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className={`rounded-lg border p-2 sm:col-span-5 ${p.elevatedBg}`}>
                <div className="mb-1.5 flex items-center justify-between text-[9.5px]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={monthIdx === 0}
                      onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                      className="rounded p-0.5 hover:bg-slate-500/20 disabled:opacity-35"
                      aria-label="Previous month"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>
                    <span className="font-mono font-semibold">{currentMonth.label}</span>
                    <button
                      type="button"
                      disabled={monthIdx === HEATMAP_MONTHS.length - 1}
                      onClick={() =>
                        setMonthIdx((i) => Math.min(HEATMAP_MONTHS.length - 1, i + 1))
                      }
                      className="rounded p-0.5 hover:bg-slate-500/20 disabled:opacity-35"
                      aria-label="Next month"
                    >
                      <ChevronRight className="h-3 w-3" />
                    </button>
                  </div>
                  <span className={`font-mono text-[9px] ${p.muted}`}>
                    {currentMonth.activeDays}d
                  </span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {currentMonth.cells.map((lvl, idx) => (
                    <span
                      key={`${currentMonth.key}-${idx}`}
                      title={`${currentMonth.key}-${String(idx + 1).padStart(2, "0")}`}
                      className={`aspect-square rounded-[2px] ${heatColor(lvl)}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 主视图：限额概览 vs 模型明细 */}
      {view === "overview" ? (
        <div className="space-y-2.5">
          {/* 滚动配额组 */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className={`flex items-center justify-between rounded-lg border p-2.5 ${p.cardBg}`}>
              <div>
                <div className="text-[10.5px] font-semibold">Gemini Group · 5h</div>
                <div className={`text-[9.5px] ${p.muted}`}>
                  {locale === "zh" ? "3 小时 23 分钟后重置" : "Resets in 3h 23m"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-emerald-500">88%</span>
                <QuotaRing pct={88} color="#10b981" />
              </div>
            </div>

            <div className={`flex items-center justify-between rounded-lg border p-2.5 ${p.cardBg}`}>
              <div>
                <div className="text-[10.5px] font-semibold">Claude & GPT · Weekly</div>
                <div className={`text-[9.5px] ${p.muted}`}>
                  {locale === "zh" ? "4 天 22 小时后重置" : "Resets in 4d 22h"}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-amber-500">52%</span>
                <QuotaRing pct={52} color="#f59e0b" />
              </div>
            </div>
          </div>

          {/* Colab 活跃实例卡 */}
          <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold">
                  {locale === "zh" ? "Google Colab 云端算力 · 184.50 CU" : "Google Colab · 184.50 CU"}
                </div>
                <div className={`text-[9.5px] ${p.muted}`}>
                  train-lora-l4 · 4.82 CU/h · {locale === "zh" ? "约可运行 38.3 小时" : "~38.3h left"}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  copyCommand(
                    "colab stop train-lora-l4",
                    locale === "zh" ? "已复制停机命令" : "Copied stop command",
                    true
                  )
                }
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[9.5px] font-semibold ${p.pillIdle}`}
              >
                <Copy className="h-3 w-3" />
                <span>{locale === "zh" ? "复制停机命令" : "Copy Stop Cmd"}</span>
              </button>
            </div>
          </div>

          {/* Google Flow 创作积分卡片 + 最近消耗展开 */}
          <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <QuotaRing pct={96.8} color="#a855f7" />
                <div>
                  <div className="text-[11px] font-semibold">
                    {locale === "zh" ? "Google Flow 创作积分" : "Google Flow Credits"}
                  </div>
                  <div className="font-mono text-[10px]">
                    <span className="font-bold text-purple-500">9,680</span> / 10,000 ·{" "}
                    <span className={p.muted}>
                      {locale === "zh" ? "已记录消耗 320" : "320 spent"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFlowLogsOpen((v) => !v)}
                  className={`rounded border px-2 py-1 text-[9.5px] font-semibold ${p.pillIdle}`}
                >
                  {flowLogsOpen
                    ? locale === "zh"
                      ? "收起最近消耗"
                      : "Hide Logs"
                    : locale === "zh"
                      ? "最近消耗 (3)"
                      : "Recent Logs (3)"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    copyCommand(
                      locale === "zh"
                        ? "请核对当前 flow.google 页面剩余积分并调用 flow_record_credits 更新快照"
                        : "Check visible flow.google credits and call flow_record_credits",
                      locale === "zh" ? "已复制核对提示词" : "Copied verify prompt",
                      true
                    )
                  }
                  className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[9.5px] font-semibold ${p.pillIdle}`}
                >
                  <Copy className="h-3 w-3" />
                  <span>{locale === "zh" ? "核对" : "Verify"}</span>
                </button>
              </div>
            </div>

            {flowLogsOpen && (
              <div className={`mt-2 space-y-1 border-t pt-2 font-mono text-[9.5px] ${p.divider}`}>
                <div className="flex justify-between">
                  <span>Shot #2 Veo 3.1 {locale === "zh" ? "视频生成" : "video"}</span>
                  <span className="text-purple-500">-120 · bal 9,680</span>
                </div>
                <div className="flex justify-between">
                  <span>Shot #1 Take 2 {locale === "zh" ? "香蕉 3 改图" : "Banana 3 edit"}</span>
                  <span className="text-purple-500">-80 · bal 9,800</span>
                </div>
                <div className="flex justify-between">
                  <span>Shot #1 {locale === "zh" ? "定妆图 16:9" : "keyframe 16:9"}</span>
                  <span className="text-purple-500">-120 · bal 9,880</span>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className={p.muted}>
              {locale === "zh"
                ? `共 ${modelsList.length} 个模型卡片`
                : `${modelsList.length} model entries`}
            </span>
            <button
              type="button"
              onClick={() => setMergeTiers((v) => !v)}
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors ${
                mergeTiers
                  ? "border-blue-500/50 bg-blue-500/15 text-blue-500"
                  : p.pillIdle
              }`}
            >
              {locale === "zh"
                ? mergeTiers
                  ? "✓ 已合并思考档位"
                  : "展开全部思考档位"
                : mergeTiers
                  ? "✓ Thinking Tiers Merged"
                  : "Show All Tiers"}
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {modelsList.map((m) => (
              <div
                key={m.name}
                className={`flex items-center justify-between rounded-lg border p-2.5 ${p.cardBg}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-[11px] font-semibold">{m.name}</span>
                    {m.tag && (
                      <span className="rounded bg-blue-500/15 px-1.5 py-0.5 text-[8.5px] font-medium text-blue-500">
                        {m.tag}
                      </span>
                    )}
                  </div>
                  <div className={`mt-0.5 truncate text-[9.5px] ${p.muted}`}>{m.tiers}</div>
                  <div className={`mt-0.5 font-mono text-[9px] ${p.muted}`}>
                    {locale === "zh" ? `${m.reset} 后重置` : `Resets ${m.reset}`}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-emerald-500">{m.pct}%</span>
                  <QuotaRing pct={m.pct} color={m.pct > 75 ? "#10b981" : "#f59e0b"} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
