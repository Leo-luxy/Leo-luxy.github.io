"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Brush,
  Check,
  Cloud,
  Columns2,
  Eye,
  HardDriveDownload,
  MousePointerClick,
  Send,
  Sparkles,
  Square,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface FlowStudioDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

type ToolMode = "preview" | "point" | "box" | "brush";

type Annotation =
  | { id: number; type: "point"; x: number; y: number; note: string }
  | { id: number; type: "box"; x: number; y: number; w: number; h: number; note: string }
  | { id: number; type: "brush"; points: { x: number; y: number }[]; note: string };

const TAKE1_SRC = "/images/projects/agy-flow-studio/demo-shot1_take1.webp";
const TAKE2_SRC = "/images/projects/agy-flow-studio/demo-shot1_take2.webp";
const SHOT2_SRC = "/images/projects/agy-flow-studio/demo-shot2_dial.webp";

export function FlowStudioDemo({ simTheme, onAgentEvent }: FlowStudioDemoProps) {
  const { locale } = useLocale();
  const p = getSimPalette(simTheme);

  const [tool, setTool] = useState<ToolMode>("box");
  const [annotations, setAnnotations] = useState<Annotation[]>([
    {
      id: 1,
      type: "box",
      x: 0.25,
      y: 0.28,
      w: 0.29,
      h: 0.56,
      note: "音箱铝壳调整为深空钛银质感",
    },
    {
      id: 2,
      type: "point",
      x: 0.72,
      y: 0.36,
      note: "磨砂灯球改为暖琥珀金柔光",
    },
  ]);
  const [overallNote, setOverallNote] = useState("");
  const [activeTake, setActiveTake] = useState<1 | 2>(1);
  const [take2Ready, setTake2Ready] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [splitPct, setSplitPct] = useState(50);
  const [downloadedShot1, setDownloadedShot1] = useState(false);
  const [credits, setCredits] = useState(9740);
  const [showCalibrate, setShowCalibrate] = useState(false);
  const [creditInput, setCreditInput] = useState("9740");

  // 实时绘制态
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(
    null
  );
  const [draftBrush, setDraftBrush] = useState<{ x: number; y: number }[] | null>(null);
  const [imgLoadedTick, setImgLoadedTick] = useState(0);

  const activeImgSrc = activeTake === 2 && take2Ready ? TAKE2_SRC : TAKE1_SRC;

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      setImgLoadedTick((n) => n + 1);
    };
    img.src = activeImgSrc;
  }, [activeImgSrc]);

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);

    // Take 1 上叠加香蕉 3 标注（Take 2 默认查看净图，但切换回 Take 1 会保留）
    if (activeTake === 1 || annotations.length > 0) {
      const shouldDraw = activeTake === 1;
      if (shouldDraw) {
        annotations.forEach((ann, idx) => {
          const num = idx + 1;
          const color = ann.type === "box" ? "#f97316" : ann.type === "point" ? "#ec4899" : "#38bdf8";

          if (ann.type === "box") {
            const bx = ann.x * w;
            const by = ann.y * h;
            const bw = ann.w * w;
            const bh = ann.h * h;
            ctx.save();
            ctx.fillStyle = "rgba(249,115,22,0.12)";
            ctx.fillRect(bx, by, bw, bh);
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.strokeRect(bx, by, bw, bh);
            ctx.restore();

            ctx.save();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(bx, by, 15, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#fff";
            ctx.stroke();
            ctx.fillStyle = "#fff";
            ctx.font = "bold 14px ui-sans-serif, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(num), bx, by + 0.5);
            ctx.restore();
          } else if (ann.type === "point") {
            const px = ann.x * w;
            const py = ann.y * h;
            ctx.save();
            ctx.fillStyle = "rgba(236,72,153,0.22)";
            ctx.beginPath();
            ctx.arc(px, py, 24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(px, py, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#fff";
            ctx.stroke();
            ctx.fillStyle = "#fff";
            ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(num), px, py + 0.5);
            ctx.restore();
          } else if (ann.type === "brush" && ann.points.length > 1) {
            ctx.save();
            ctx.strokeStyle = "rgba(56,189,248,0.68)";
            ctx.lineWidth = 18;
            ctx.lineCap = "round";
            ctx.lineJoin = "round";
            ctx.beginPath();
            ctx.moveTo(ann.points[0].x * w, ann.points[0].y * h);
            for (let i = 1; i < ann.points.length; i += 1) {
              ctx.lineTo(ann.points[i].x * w, ann.points[i].y * h);
            }
            ctx.stroke();
            ctx.restore();

            const first = ann.points[0];
            ctx.save();
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(first.x * w, first.y * h, 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.lineWidth = 2.5;
            ctx.strokeStyle = "#fff";
            ctx.stroke();
            ctx.fillStyle = "#fff";
            ctx.font = "bold 13px ui-sans-serif, system-ui, sans-serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(String(num), first.x * w, first.y * h + 0.5);
            ctx.restore();
          }
        });
      }
    }

    if (draftBox) {
      ctx.save();
      ctx.fillStyle = "rgba(249,115,22,0.16)";
      ctx.fillRect(draftBox.x * w, draftBox.y * h, draftBox.w * w, draftBox.h * h);
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(draftBox.x * w, draftBox.y * h, draftBox.w * w, draftBox.h * h);
      ctx.restore();
    }

    if (draftBrush && draftBrush.length > 1) {
      ctx.save();
      ctx.strokeStyle = "rgba(56,189,248,0.68)";
      ctx.lineWidth = 18;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(draftBrush[0].x * w, draftBrush[0].y * h);
      for (let i = 1; i < draftBrush.length; i += 1) {
        ctx.lineTo(draftBrush[i].x * w, draftBrush[i].y * h);
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [activeTake, annotations, draftBox, draftBrush]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas, imgLoadedTick]);

  const getNormPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === "preview" || compareMode || activeTake === 2) return;
    const pt = getNormPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);

    if (tool === "point") {
      const nextId = Date.now();
      setAnnotations((prev) => [
        ...prev,
        {
          id: nextId,
          type: "point",
          x: pt.x,
          y: pt.y,
          note: locale === "zh" ? "调整此处材质与高光" : "Refine material & glow here",
        },
      ]);
      return;
    }

    if (tool === "box") {
      dragStartRef.current = pt;
      setDraftBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
    } else if (tool === "brush") {
      dragStartRef.current = pt;
      setDraftBrush([pt]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStartRef.current) return;
    const pt = getNormPoint(e);
    if (tool === "box") {
      const start = dragStartRef.current;
      setDraftBox({
        x: Math.min(start.x, pt.x),
        y: Math.min(start.y, pt.y),
        w: Math.abs(pt.x - start.x),
        h: Math.abs(pt.y - start.y),
      });
    } else if (tool === "brush") {
      setDraftBrush((prev) => (prev ? [...prev, pt] : [pt]));
    }
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current) return;
    if (tool === "box" && draftBox && draftBox.w > 0.03 && draftBox.h > 0.03) {
      setAnnotations((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "box",
          ...draftBox,
          note: locale === "zh" ? "替换该区域材质/颜色" : "Update region material/color",
        },
      ]);
    } else if (tool === "brush" && draftBrush && draftBrush.length > 2) {
      setAnnotations((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "brush",
          points: draftBrush,
          note: locale === "zh" ? "蒙版局部重绘" : "Masked local repaint",
        },
      ]);
    }
    dragStartRef.current = null;
    setDraftBox(null);
    setDraftBrush(null);
  };

  const handleSendToAgent = () => {
    if (generating) return;
    setGenerating(true);
    const regionSummary =
      annotations.length > 0
        ? annotations.map((a, i) => `#${i + 1} (${a.type}): ${a.note}`)
        : [overallNote || (locale === "zh" ? "优化整体光影与氛围灯球色温" : "Warm globe light & lighting")];

    onAgentEvent({
      toolBadge: "Nano Banana 3 · annotated.png + mask.png received",
      text: {
        en: "Applying localized Banana 3 edits to generate Shot #1 Take 2 (remote_preview):",
        zh: "已收到香蕉 3 选区标注（annotated.png + 黑白 mask.png），正在生成 Take 2 在线预览：",
      },
      bullets: regionSummary.slice(0, 3).map((line) => ({ en: line, zh: line })),
    });

    window.setTimeout(() => {
      setTake2Ready(true);
      setActiveTake(2);
      setCompareMode(true);
      setGenerating(false);
      setCredits((c) => Math.max(0, c - 80));
      setCreditInput(String(Math.max(0, credits - 80)));
      dispatchToast(
        locale === "zh"
          ? "Take 2 已生成！可拖动对比滑块查看暖琥珀金灯球变化"
          : "Take 2 ready! Drag slider to compare Take 1 vs Take 2"
      );
    }, 900);
  };

  const handleConfirmDownload = () => {
    setDownloadedShot1(true);
    onAgentEvent({
      toolBadge: "flow_mark_downloaded · Shot #1 Take 2 saved",
      text: {
        en: "User approved Take 2. Asset state upgraded from remote_preview to downloaded.",
        zh: "已确认采用 Take 2，资产门禁由「☁️ 在线预览」升级为「💾 已下载」。",
      },
    });
    dispatchToast(
      locale === "zh"
        ? "已升级为 💾 已下载（演示模式不真实写入磁盘）"
        : "Upgraded to 💾 Downloaded (demo only)"
    );
  };

  const handleSaveCredits = () => {
    const parsed = Number.parseInt(creditInput, 10);
    if (!Number.isFinite(parsed) || parsed < 0) return;
    setCredits(parsed);
    setShowCalibrate(false);
    dispatchToast(locale === "zh" ? `已校准 Flow 积分快照：${parsed}` : `Flow credits calibrated: ${parsed}`);
  };

  return (
    <div
      className={`space-y-3 rounded-xl border p-3 transition-all ${p.elevatedBg} ${
        generating ? "plugin-glow-frame border-purple-500/40" : ""
      }`}
    >
      {/* 顶部导演栏与积分快照 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-purple-600 text-[11px] font-bold text-white shadow-sm">
            FS
          </span>
          <div>
            <div className="text-xs font-semibold">
              {locale === "zh" ? "Flow Studio · 导演与审片工作台" : "Flow Studio · Director Stage"}
            </div>
            <div className={`text-[10px] ${p.muted}`}>
              {locale === "zh" ? "官方内置浏览器 · 先预览确认后再下载" : "Official browser · Preview before download"}
            </div>
          </div>
        </div>
        <div className="relative flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowCalibrate((v) => !v)}
            className={`rounded-md border px-2 py-1 font-mono text-[10px] font-medium transition-colors ${p.pillIdle}`}
          >
            Flow: {credits} / 10000
          </button>
          {showCalibrate && (
            <div
              className={`absolute right-0 top-8 z-30 w-56 rounded-lg border p-2.5 shadow-xl ${p.elevatedBg}`}
            >
              <div className="mb-1.5 flex items-center justify-between text-[10.5px] font-semibold">
                <span>{locale === "zh" ? "校准可见积分快照" : "Calibrate Credits"}</span>
                <button type="button" onClick={() => setShowCalibrate(false)} aria-label="Close">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  value={creditInput}
                  onChange={(e) => setCreditInput(e.target.value)}
                  className={`w-full rounded border px-2 py-1 font-mono text-[11px] ${p.inputBg}`}
                />
                <button
                  type="button"
                  onClick={handleSaveCredits}
                  className="rounded bg-purple-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-purple-500"
                >
                  {locale === "zh" ? "保存" : "Save"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 舞台控制与工具栏 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <span className="rounded-full bg-purple-500/15 px-2 py-0.5 font-semibold text-purple-600 dark:text-purple-300">
              Shot #1 · Take {activeTake}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium ${
                downloadedShot1
                  ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                  : "bg-sky-500/15 text-sky-600 dark:text-sky-300"
              }`}
            >
              {downloadedShot1 ? (
                <>
                  <HardDriveDownload className="h-3 w-3" />
                  <span>{locale === "zh" ? "已下载" : "Downloaded"}</span>
                </>
              ) : (
                <>
                  <Cloud className="h-3 w-3" />
                  <span>{locale === "zh" ? "在线预览（未下载）" : "remote_preview"}</span>
                </>
              )}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmDownload}
            disabled={downloadedShot1}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] font-semibold transition-all ${
              downloadedShot1
                ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 cursor-default"
                : "bg-emerald-600 text-white hover:bg-emerald-500"
            }`}
          >
            <Check className="h-3 w-3" />
            <span>
              {downloadedShot1
                ? locale === "zh"
                  ? "已定稿落盘"
                  : "Saved Locally"
                : locale === "zh"
                  ? "确认可用并下载到本地"
                  : "Confirm & Download"}
            </span>
          </button>
        </div>

        {/* 香蕉 3 工具按钮 */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: "preview" as const, icon: Eye, label: locale === "zh" ? "纯预览" : "Preview" },
              { id: "point" as const, icon: MousePointerClick, label: locale === "zh" ? "点选物体" : "Point" },
              { id: "box" as const, icon: Square, label: locale === "zh" ? "框选区域" : "Box" },
              { id: "brush" as const, icon: Brush, label: locale === "zh" ? "涂抹蒙版" : "Brush" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTool(item.id);
                    setCompareMode(false);
                    if (activeTake === 2 && item.id !== "preview") {
                      setActiveTake(1);
                    }
                  }}
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                    tool === item.id && !compareMode
                      ? "border-purple-500 bg-purple-500/15 text-purple-600 dark:text-purple-300"
                      : p.pillIdle
                  }`}
                >
                  <Icon className="h-3 w-3" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {take2Ready && (
              <button
                type="button"
                onClick={() => setCompareMode((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[10px] font-medium transition-colors ${
                  compareMode
                    ? "border-amber-500 bg-amber-500/20 text-amber-600 dark:text-amber-300"
                    : p.pillIdle
                }`}
              >
                <Columns2 className="h-3 w-3" />
                <span>{locale === "zh" ? "前后对比" : "Compare"}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAnnotations((prev) => prev.slice(0, -1))}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] ${p.pillIdle}`}
              title="Undo"
            >
              <Undo2 className="h-3 w-3" />
              <span>{locale === "zh" ? "撤销" : "Undo"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAnnotations([])}
              className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] ${p.pillIdle}`}
              title="Clear"
            >
              <Trash2 className="h-3 w-3" />
              <span>{locale === "zh" ? "清空" : "Clear"}</span>
            </button>
          </div>
        </div>

        {/* 真实 HTML5 Canvas / 前后对比舞台 */}
        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-slate-700/40 bg-slate-950 select-none">
          {compareMode && take2Ready ? (
            <div className="relative h-full w-full">
              <img
                src={TAKE2_SRC}
                alt="Shot 1 Take 2"
                className="pointer-events-none h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <img
                  src={TAKE1_SRC}
                  alt="Shot 1 Take 1"
                  className="h-full w-full object-cover"
                />
              </div>
              <div
                className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                style={{ left: `${splitPct}%` }}
              >
                <span className="absolute top-1/2 left-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-slate-900/80 text-[10px] font-bold text-white shadow">
                  ↔
                </span>
              </div>
              <span className="pointer-events-none absolute top-2 left-2 rounded bg-black/65 px-1.5 py-0.5 text-[9.5px] font-medium text-white">
                Take 1 · Cyan Globe
              </span>
              <span className="pointer-events-none absolute top-2 right-2 rounded bg-amber-600/90 px-1.5 py-0.5 text-[9.5px] font-medium text-white">
                Take 2 · Warm Amber
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                aria-label="Compare Take 1 and Take 2"
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className={`h-full w-full touch-none object-cover ${
                tool === "preview" || activeTake === 2 ? "cursor-default" : "cursor-crosshair"
              }`}
            />
          )}

          {generating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/65 text-white backdrop-blur-[2px]">
              <Sparkles className="h-6 w-6 animate-pulse text-amber-400" />
              <span className="mt-2 text-xs font-semibold">
                {locale === "zh" ? "正在合成 Take 2 暖琥珀金灯球…" : "Generating Take 2 warm amber globe..."}
              </span>
            </div>
          )}
        </div>

        {/* 标注列表与修改说明 */}
        <div className="mt-2 space-y-1.5">
          {annotations.map((ann, idx) => (
            <div
              key={ann.id}
              className={`flex items-center gap-2 rounded-md border px-2 py-1 text-[10px] ${p.elevatedBg}`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold text-white ${
                  ann.type === "box"
                    ? "bg-orange-500"
                    : ann.type === "point"
                      ? "bg-pink-500"
                      : "bg-sky-500"
                }`}
              >
                {idx + 1}
              </span>
              <input
                type="text"
                value={ann.note}
                onChange={(e) => {
                  const val = e.target.value;
                  setAnnotations((prev) =>
                    prev.map((item) => (item.id === ann.id ? { ...item, note: val } : item))
                  );
                }}
                className="min-w-0 flex-1 bg-transparent text-[10.5px] outline-none"
              />
              <button
                type="button"
                onClick={() => setAnnotations((prev) => prev.filter((item) => item.id !== ann.id))}
                className={`text-[9.5px] hover:text-rose-500 ${p.muted}`}
              >
                {locale === "zh" ? "移除" : "Del"}
              </button>
            </div>
          ))}

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <input
              type="text"
              value={overallNote}
              onChange={(e) => setOverallNote(e.target.value)}
              placeholder={
                locale === "zh"
                  ? "总体补充说明（可选，例如：整体色调改为日落暖光）"
                  : "Optional global note (e.g. warmer sunset lighting)"
              }
              className={`min-w-0 flex-1 rounded-md border px-2.5 py-1.5 text-[10.5px] ${p.inputBg}`}
            />
            <button
              type="button"
              onClick={handleSendToAgent}
              disabled={generating}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-gradient-to-r from-orange-500 to-fuchsia-600 px-3 py-1.5 text-[10.5px] font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              <Send className="h-3 w-3" />
              <span>
                {locale === "zh" ? "发送选区给 Agent 修改" : "Send Regions to Agent"}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2 镜故事板画廊 */}
      <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
        <div className="mb-2 flex items-center justify-between text-[10.5px]">
          <span className="font-semibold">
            {locale === "zh" ? "分镜故事板画廊 (2 镜)" : "Storyboard Gallery (2 Shots)"}
          </span>
          <span className={`text-[9.5px] ${p.muted}`}>
            {locale === "zh" ? "点击 Take 可即时切换舞台" : "Click a take to inspect"}
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className={`rounded-lg border p-2 ${p.elevatedBg}`}>
            <div className="mb-1.5 flex items-center justify-between text-[10px]">
              <span className="font-semibold">#1 {locale === "zh" ? "晨光桌面主定妆" : "Desk Speaker Hero"}</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTake(1);
                    setCompareMode(false);
                  }}
                  className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                    activeTake === 1 && !compareMode
                      ? "bg-purple-600 text-white"
                      : p.pillIdle
                  }`}
                >
                  Take 1
                </button>
                {take2Ready && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTake(2);
                      setCompareMode(false);
                    }}
                    className={`rounded px-1.5 py-0.5 text-[9px] font-semibold ${
                      activeTake === 2 && !compareMode
                        ? "bg-amber-600 text-white"
                        : p.pillIdle
                    }`}
                  >
                    Take 2
                  </button>
                )}
              </div>
            </div>
            <div className="relative overflow-hidden rounded">
              <img
                src={take2Ready && activeTake === 2 ? TAKE2_SRC : TAKE1_SRC}
                alt="Shot 1"
                className="aspect-[16/9] w-full object-cover"
              />
              <span
                className={`absolute top-1.5 left-1.5 rounded px-1.5 py-0.5 text-[9px] font-semibold text-white ${
                  downloadedShot1 ? "bg-emerald-600/90" : "bg-sky-600/90"
                }`}
              >
                {downloadedShot1
                  ? locale === "zh"
                    ? "💾 已下载"
                    : "💾 Downloaded"
                  : locale === "zh"
                    ? "☁️ 在线预览"
                    : "☁️ Preview"}
              </span>
            </div>
          </div>

          <div className={`rounded-lg border p-2 ${p.elevatedBg}`}>
            <div className="mb-1.5 flex items-center justify-between text-[10px]">
              <span className="font-semibold">#2 {locale === "zh" ? "滚花旋钮微距" : "CNC Dial Macro"}</span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-600 dark:text-emerald-300">
                Take 1 ✓
              </span>
            </div>
            <div className="relative overflow-hidden rounded">
              <img
                src={SHOT2_SRC}
                alt="Shot 2 CNC Dial"
                className="aspect-[16/9] w-full object-cover"
              />
              <span className="absolute top-1.5 left-1.5 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                {locale === "zh" ? "💾 已下载" : "💾 Downloaded"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
