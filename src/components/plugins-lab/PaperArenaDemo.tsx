"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileOutput,
  Send,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface PaperArenaDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

type VenueId = "eswa" | "ieee" | "neurips" | "ol";
type Decision = "edit_body" | "rebuttal_only" | "appendix_todo" | "ignore";

const VENUE_PRESETS: Record<
  VenueId,
  {
    label: string;
    badge: string;
    checks: { ok: boolean; text: LocalizedText }[];
  }
> = {
  eswa: {
    label: "ESWA / Elsevier",
    badge: "Highlights ≤ 85",
    checks: [
      { ok: false, text: { en: "Highlights #2 exceeds 85 chars", zh: "Highlights 超 85 字符 1 条" } },
      { ok: true, text: { en: "CRediT / COI / Data ready", zh: "CRediT / COI / Data 齐全" } },
      { ok: false, text: { en: "GenAI declaration missing", zh: "缺少 GenAI 声明" } },
    ],
  },
  ieee: {
    label: "IEEE Transactions",
    badge: "Abstract 150-250w",
    checks: [
      { ok: true, text: { en: "Abstract 196 words", zh: "摘要 196 词合规" } },
      { ok: true, text: { en: "No \\cite in abstract", zh: "摘要无 \\cite 引用" } },
      { ok: true, text: { en: "IEEEkeywords present", zh: "IEEEkeywords 已包含" } },
    ],
  },
  neurips: {
    label: "NeurIPS / ICLR",
    badge: "Double-Blind",
    checks: [
      { ok: false, text: { en: "Non-anon repo link in Sec.4", zh: "第 4 节含非匿名链接" } },
      { ok: true, text: { en: "Limitations section found", zh: "已含 Limitations 章节" } },
      { ok: true, text: { en: "Paper checklist included", zh: "已附 Paper Checklist" } },
    ],
  },
  ol: {
    label: "Optics Letters",
    badge: "4-Page Letter",
    checks: [
      { ok: true, text: { en: "Budget: 3.8 / 4 pages", zh: "篇幅 3.8 / 4 页紧凑" } },
      { ok: true, text: { en: "Funding & Disclosures OK", zh: "Funding 声明齐全" } },
      { ok: false, text: { en: "Orphan \\label{fig:3}", zh: "孤立标签 fig:3" } },
    ],
  },
};

const CARDS: {
  id: string;
  tier: string;
  title: LocalizedText;
  anchor: string;
  quote: string;
  suggestion: LocalizedText;
  trimNote: LocalizedText;
  delta: string;
  guardrail: "none" | "anti_defensive" | "off_axis";
}[] = [
  {
    id: "m1",
    tier: "MAJOR #1",
    title: {
      en: "Add 5-seed variance & Wilcoxon significance test",
      zh: "补充多随机种子方差与 Wilcoxon 显著性检验",
    },
    anchor: "sections/exp.tex:L2",
    quote: "We evaluate our expert system across 5 seeds with single-run accuracy at SNR = -4 dB.",
    suggestion: {
      en: "Report mean ± std and paired Wilcoxon p-value inline while trimming a redundant 21-word background line.",
      zh: "就地补入 5 种子均值±标准差与 Wilcoxon p 值，并同步删减同章 21 词教科书背景句保持篇幅紧致。",
    },
    trimNote: { en: "Swap trim: -21 words (net -1 word)", zh: "等量对冲：删 21 词（净 -1 词）" },
    delta: "-1 w",
    guardrail: "none",
  },
  {
    id: "m2",
    tier: "MAJOR #2",
    title: {
      en: "Off-scope request for 10B LLM comparison",
      zh: "建议补充百亿级大模型离线极限榜单对比",
    },
    anchor: "sections/intro.tex:L18",
    quote: "Our goal is low-latency edge deployment under strict SNR = -4 dB constraints.",
    suggestion: {
      en: "Flagged off_axis_warning — keep edge focus intact and route this critique to Rebuttal Only.",
      zh: "已触发主线隔离紫盾 off_axis_warning：建议仅在 Rebuttal 回复，避免改乱正文边缘轻量化叙事。",
    },
    trimNote: { en: "Protected Golden Zone (Intro)", zh: "受保护黄金叙事区（Intro）" },
    delta: "0 w",
    guardrail: "off_axis",
  },
  {
    id: "p1",
    tier: "POLISH #1",
    title: {
      en: "Avoid self-deprecating apology sentence in Abstract",
      zh: "拦截摘要中过度自我贬低的防御性道歉句",
    },
    anchor: "sections/abs.tex:L6",
    quote: "Although our method still suffers from severe limitations in general tasks...",
    suggestion: {
      en: "Replace apology phrasing with scoped objective conditions (industrial low-SNR monitoring).",
      zh: "反防御黄灯提示：将心虚道歉句替换为清晰的适用边界陈述，避免主动替审稿人攻击自己。",
    },
    trimNote: { en: "Protected Golden Zone (Abstract)", zh: "受保护黄金叙事区（Abstract）" },
    delta: "-4 w",
    guardrail: "anti_defensive",
  },
];

const DECISION_OPTIONS: { id: Decision; key: string; label: LocalizedText; color: string }[] = [
  { id: "edit_body", key: "1", label: { en: "Edit Body", zh: "改正文" }, color: "#14b8a6" },
  { id: "rebuttal_only", key: "2", label: { en: "Rebuttal", zh: "仅回复" }, color: "#a855f7" },
  { id: "appendix_todo", key: "3", label: { en: "Appendix", zh: "放附录" }, color: "#f59e0b" },
  { id: "ignore", key: "4", label: { en: "Ignore", zh: "忽略" }, color: "#64748b" },
];

export function PaperArenaDemo({ simTheme, onAgentEvent }: PaperArenaDemoProps) {
  const { locale, t } = useLocale();
  const p = getSimPalette(simTheme);
  const [venue, setVenue] = useState<VenueId>("eswa");
  const [blueMode, setBlueMode] = useState(true);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({
    m1: "edit_body",
    m2: "rebuttal_only",
    p1: "ignore",
  });

  const activeVenue = VENUE_PRESETS[venue];
  const editBodyCount = Object.values(decisions).filter((d) => d === "edit_body").length;

  const handleDecide = (cardId: string, d: Decision) => {
    setDecisions((prev) => ({ ...prev, [cardId]: d }));
  };

  const handlePushDiff = () => {
    dispatchToast(
      locale === "zh"
        ? `已同步 ${editBodyCount} 处正文修改并触发局部 Diff（演示）`
        : `Synced ${editBodyCount} body edit(s) to agent context (sandbox)`
    );
    onAgentEvent({
      toolBadge: `updateModelContext · ${activeVenue.label} · ${blueMode ? "\\textcolor{blue}" : "Clean"}`,
      text: {
        en: `Synced triage decisions (${editBodyCount} edit_body) under ${activeVenue.label} lens ready for targeted edit_file diffs.`,
        zh: `已按「${activeVenue.label}」透镜同步拍板结果（正文修改 ${editBodyCount} 处，模式：${blueMode ? "标蓝返修" : "纯净直改"}），仅局部触发原生红绿 Diff。`,
      },
    });
  };

  const handleExportRebuttal = () => {
    dispatchToast(
      locale === "zh"
        ? "已 0-Token 导出 Rebuttal 矩阵 / 精读大纲（演示）"
        : "Exported Rebuttal matrix & reading outline (sandbox)"
    );
    onAgentEvent({
      toolBadge: "arena_export_artifact · Rebuttal Matrix · 0-Token",
      text: {
        en: "Generated structured Point-by-Point Rebuttal matrix and 10-slide critical reading outline.",
        zh: "已 0-Token 导出结构化审稿回复矩阵与 10 页外刊组会批判性精读大纲。",
      },
    });
  };

  return (
    <div className="space-y-3 text-xs">
      {/* 顶栏：刊物透镜切换 + 标蓝/纯净模式 */}
      <div className={`rounded-xl border p-3 ${p.cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-teal-600 text-[10px] font-bold text-white">
              PA
            </span>
            <span>Paper Arena · L0→L3</span>
            <span className="rounded-full border border-teal-500/35 bg-teal-500/10 px-2 py-0.5 font-mono text-[9.5px] text-teal-400">
              Major 2/3 · Polish 1/3
            </span>
          </div>

          <button
            type="button"
            onClick={() => setBlueMode((v) => !v)}
            className={`rounded-lg border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
              blueMode
                ? "border-sky-500/50 bg-sky-500/15 text-sky-400"
                : p.pillIdle
            }`}
          >
            {blueMode ? "\\textcolor{blue}" : locale === "zh" ? "纯净模式" : "Clean Mode"}
          </button>
        </div>

        {/* 透镜胶囊切换 */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(Object.keys(VENUE_PRESETS) as VenueId[]).map((vid) => {
            const active = venue === vid;
            return (
              <button
                key={vid}
                type="button"
                onClick={() => setVenue(vid)}
                className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors ${
                  active
                    ? "border-teal-500/60 bg-teal-500/20 text-teal-400"
                    : p.pillIdle
                }`}
              >
                {VENUE_PRESETS[vid].label}
              </button>
            );
          })}
        </div>

        {/* 0-Token 预检结果 */}
        <div className="mt-2 flex flex-wrap gap-1.5 text-[9.5px]">
          {activeVenue.checks.map((c, idx) => (
            <span
              key={idx}
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                c.ok
                  ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-500"
                  : "border-amber-500/40 bg-amber-500/10 text-amber-500"
              }`}
            >
              {c.ok ? <CheckCircle2 className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
              <span>{t(c.text)}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 防膨胀审稿卡片（Major ≤ 3 / Polish ≤ 3） */}
      <div className="space-y-2.5">
        {CARDS.map((card) => {
          const current = decisions[card.id];
          return (
            <div key={card.id} className={`rounded-xl border p-2.5 ${p.elevatedBg}`}>
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-teal-500/20 px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-teal-400">
                    {card.tier}
                  </span>
                  <span className={`font-mono text-[9.5px] ${p.muted}`}>{card.anchor}</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[9.5px] text-emerald-500">
                    {card.delta}
                  </span>
                </div>

                {card.guardrail === "off_axis" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2 py-0.5 text-[9px] font-semibold text-violet-400">
                    <ShieldAlert className="h-2.5 w-2.5" />
                    off_axis_warning
                  </span>
                )}
                {card.guardrail === "anti_defensive" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[9px] font-semibold text-amber-400">
                    <ShieldCheck className="h-2.5 w-2.5" />
                    {locale === "zh" ? "反防御黄灯" : "Anti-Defensive"}
                  </span>
                )}
              </div>

              <div className="mt-1.5 text-[11px] font-semibold">{t(card.title)}</div>
              <div className={`mt-1 rounded-md border px-2 py-1 font-mono text-[9.5px] ${p.cardBg} ${p.muted}`}>
                &ldquo;{card.quote}&rdquo;
              </div>
              <p className={`mt-1.5 text-[10px] leading-relaxed ${p.subtle}`}>{t(card.suggestion)}</p>
              <div className={`mt-1 text-[9.5px] ${p.muted}`}>{t(card.trimNote)}</div>

              <div className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {DECISION_OPTIONS.map((opt) => {
                  const selected = current === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleDecide(card.id, opt.id)}
                      className="rounded-md border px-1.5 py-1 text-[10px] font-semibold transition-all"
                      style={{
                        borderColor: selected ? opt.color : "rgba(148,163,184,0.28)",
                        backgroundColor: selected ? `${opt.color}26` : "transparent",
                        color: selected ? opt.color : undefined,
                      }}
                    >
                      [{opt.key}] {t(opt.label)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* 底部闭环按钮 */}
      <div className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 ${p.cardBg}`}>
        <span className={`font-mono text-[10px] ${p.muted}`}>
          {locale === "zh"
            ? `已选正文修改 ${editBodyCount} 处 · 净篇幅紧致`
            : `${editBodyCount} edit_body selected · balanced`}
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handlePushDiff}
            className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-[10.5px] font-semibold text-white transition-opacity hover:opacity-90"
          >
            <Send className="h-3 w-3" />
            <span>{locale === "zh" ? "推送原生 Diff" : "Push Native Diff"}</span>
          </button>
          <button
            type="button"
            onClick={handleExportRebuttal}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[10.5px] font-semibold transition-colors hover:border-teal-400 ${p.elevatedBg}`}
          >
            <FileOutput className="h-3 w-3" />
            <span>{locale === "zh" ? "导出 Rebuttal" : "Export Matrix"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
