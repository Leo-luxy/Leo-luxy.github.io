"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AtSign,
  Code2,
  FileImage,
  FileText,
  GitBranch,
  Save,
  Search,
  X,
} from "lucide-react";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { dispatchToast } from "../GlobalToast";
import { getSimPalette, type SimTheme } from "./types";

interface BetterSidebarDemoProps {
  simTheme: SimTheme;
  onAgentEvent: (event: {
    toolBadge: string;
    text: LocalizedText;
    bullets?: LocalizedText[];
  }) => void;
}

type LayoutMode = "split-h" | "split-v" | "tree" | "preview";
type FileKind = "markdown" | "code" | "pdf" | "tiff";

interface DemoFile {
  path: string;
  name: string;
  kind: FileKind;
  gitStatus?: "M" | "A" | "U";
  gitStat?: string;
}

const DEMO_FILES: DemoFile[] = [
  { path: "docs/experiment-notes.md", name: "experiment-notes.md", kind: "markdown", gitStatus: "M", gitStat: "+43 -1" },
  { path: "docs/calibration-report.pdf", name: "calibration-report.pdf", kind: "pdf" },
  { path: "src/analyzer.py", name: "analyzer.py", kind: "code", gitStatus: "M", gitStat: "+16 -1" },
  { path: "src/interference_scan.tif", name: "interference_scan.tif", kind: "tiff", gitStatus: "U", gitStat: "bin" },
  { path: "src/wavefront_fit.py", name: "wavefront_fit.py", kind: "code", gitStatus: "A", gitStat: "+12" },
  { path: "pyproject.toml", name: "pyproject.toml", kind: "code", gitStatus: "M", gitStat: "+2 -2" },
];

const INITIAL_ANALYZER_CODE = `import numpy as np
from scipy.fftpack import dctn, idctn

def unwrap_phase_dct(wrapped: np.ndarray) -> np.ndarray:
    """2D DCT Poisson phase unwrapping (zero-copy friendly)."""
    dy = np.angle(np.exp(1j * np.diff(wrapped, axis=0, prepend=wrapped[:1, :])))
    dx = np.angle(np.exp(1j * np.diff(wrapped, axis=1, prepend=wrapped[:, :1])))
    rho = np.diff(dy, axis=0, append=0.0) + np.diff(dx, axis=1, append=0.0)
    ny, nx = wrapped.shape
    ky = np.arange(ny)[:, None]
    kx = np.arange(nx)[None, :]
    denom = 2.0 * (np.cos(np.pi * kx / nx) + np.cos(np.pi * ky / ny) - 2.0)
    denom[0, 0] = 1.0
    phi_hat = dctn(rho, norm="ortho") / denom
    phi_hat[0, 0] = 0.0
    return idctn(phi_hat, norm="ortho")`;

function TiffFringeCanvas({ frame }: { frame: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    const img = ctx.createImageData(w, h);
    const data = img.data;
    const phaseShift = (frame * Math.PI) / 2;

    for (let y = 0; y < h; y += 1) {
      const ny = (y - h / 2) / (h * 0.42);
      for (let x = 0; x < w; x += 1) {
        const nx = (x - w / 2) / (w * 0.42);
        const r2 = nx * nx + ny * ny;
        const idx = (y * w + x) * 4;
        if (r2 > 1.05) {
          data[idx] = 12;
          data[idx + 1] = 18;
          data[idx + 2] = 28;
          data[idx + 3] = 255;
        } else {
          const val =
            0.5 +
            0.48 *
              Math.cos(
                10 * r2 + 3.2 * nx - 1.6 * ny + phaseShift
              ) *
              Math.exp(-0.28 * r2);
          const g = Math.round(Math.max(0, Math.min(255, val * 255)));
          data[idx] = Math.round(g * 0.25);
          data[idx + 1] = Math.round(g * 0.88);
          data[idx + 2] = g;
          data[idx + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [frame]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={180}
      className="h-44 w-full rounded-lg border border-slate-700/60 bg-slate-950 object-cover"
    />
  );
}

export function BetterSidebarDemo({ simTheme, onAgentEvent }: BetterSidebarDemoProps) {
  const { locale } = useLocale();
  const p = getSimPalette(simTheme);

  const [layout, setLayout] = useState<LayoutMode>("split-h");
  const [branch, setBranch] = useState<"main" | "feat/dct-unwrap">("main");
  const [gitMode, setGitMode] = useState(false);
  const [query, setQuery] = useState("");
  const [openTabs, setOpenTabs] = useState<string[]>([
    "docs/experiment-notes.md",
    "src/analyzer.py",
    "src/interference_scan.tif",
  ]);
  const [activePath, setActivePath] = useState<string>("docs/experiment-notes.md");
  const [diffMode, setDiffMode] = useState(false);
  const [codeContent, setCodeContent] = useState(INITIAL_ANALYZER_CODE);
  const [dirtyCode, setDirtyCode] = useState(false);
  const [tiffFrame, setTiffFrame] = useState(0);

  const visibleFiles = useMemo(() => {
    const base = gitMode ? DEMO_FILES.filter((f) => Boolean(f.gitStatus)) : DEMO_FILES;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((f) => f.path.toLowerCase().includes(q));
  }, [gitMode, query]);

  const activeFile = DEMO_FILES.find((f) => f.path === activePath) || DEMO_FILES[0];

  const openFile = (path: string) => {
    setOpenTabs((prev) => (prev.includes(path) ? prev : [...prev, path]));
    setActivePath(path);
    if (layout === "tree") setLayout("split-h");
  };

  const closeTab = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    setOpenTabs((prev) => {
      const next = prev.filter((item) => item !== path);
      if (activePath === path && next.length > 0) {
        setActivePath(next[next.length - 1]);
      }
      return next.length > 0 ? next : [DEMO_FILES[0].path];
    });
  };

  const handleCopyRef = async (path: string) => {
    const ref = `@${path}`;
    try {
      await navigator.clipboard.writeText(ref);
    } catch {
      // 忽略剪贴板权限异常
    }
    dispatchToast(locale === "zh" ? `已复制引用 ${ref}` : `Copied reference ${ref}`);
    onAgentEvent({
      toolBadge: `reference · ${ref}`,
      text: {
        en: `Added workspace reference ${ref} to your prompt context (symlink-safe guard verified).`,
        zh: `已将工作区引用 ${ref} 回传至对话上下文（已通过软链接逃逸安全校验）。`,
      },
    });
  };

  const handleSaveCode = () => {
    setDirtyCode(false);
    dispatchToast(locale === "zh" ? "已模拟原子写盘保存 (⌘S)" : "Saved via simulated atomic write (⌘S)");
    onAgentEvent({
      toolBadge: `atomic_write · ${activeFile.path}`,
      text: {
        en: `Saved inline edits to ${activeFile.path} with temp-file atomic rename.`,
        zh: `已将 ${activeFile.path} 的行内修改通过临时文件原子写盘保存。`,
      },
    });
  };

  const handleToggleBranch = () => {
    const next = branch === "main" ? "feat/dct-unwrap" : "main";
    setBranch(next);
    dispatchToast(locale === "zh" ? `已切换至分支 ${next}` : `Switched branch to ${next}`);
  };

  const showTree = layout !== "preview";
  const showPreview = layout !== "tree";

  return (
    <div className={`overflow-hidden rounded-xl border ${p.elevatedBg}`}>
      {/* 顶栏：分支选择 / Git · 5 / 4 种布局切换 */}
      <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-2.5 py-2 ${p.cardBg} ${p.divider}`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleBranch}
            className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 font-mono text-[10px] font-semibold ${p.elevatedBg}`}
            title="Switch branch"
          >
            <GitBranch className="h-3 w-3 text-blue-500" />
            <span>quantum-optics-lab · {branch}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setGitMode((v) => !v);
              setDiffMode((v) => !v || true);
            }}
            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
              gitMode
                ? "border-amber-500 bg-amber-500 text-white"
                : "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300"
            }`}
          >
            Git · 5
          </button>
        </div>

        <div className="flex items-center gap-0.5 rounded-md border p-0.5 border-slate-500/20">
          {[
            { id: "split-h" as const, label: locale === "zh" ? "左右" : "H" },
            { id: "split-v" as const, label: locale === "zh" ? "上下" : "V" },
            { id: "tree" as const, label: locale === "zh" ? "仅树" : "Tree" },
            { id: "preview" as const, label: locale === "zh" ? "仅看" : "View" },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setLayout(m.id)}
              className={`rounded px-2 py-0.5 text-[9.5px] font-semibold transition-colors ${
                layout === m.id ? "bg-blue-600 text-white" : p.muted
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 主工作区容器（支持 4 种布局） */}
      <div
        className={`flex min-h-[340px] ${
          layout === "split-v" ? "flex-col" : "flex-col sm:flex-row"
        }`}
      >
        {/* 文件树与搜索栏 */}
        {showTree && (
          <div
            className={`shrink-0 border-b p-2 ${p.cardBg} ${p.divider} ${
              layout === "split-h" ? "sm:w-48 sm:border-r sm:border-b-0" : "w-full"
            }`}
          >
            <div className={`mb-2 flex items-center gap-1.5 rounded-md border px-2 py-1 ${p.inputBg}`}>
              <Search className="h-3 w-3 shrink-0 opacity-60" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={locale === "zh" ? "搜索文件..." : "Search files..."}
                className="w-full bg-transparent text-[10px] outline-none"
              />
            </div>

            <div className="space-y-1">
              {visibleFiles.map((file) => {
                const isActive = file.path === activePath;
                return (
                  <div
                    key={file.path}
                    className={`group flex items-center justify-between gap-1 rounded-md px-1.5 py-1 text-[10px] transition-colors ${
                      isActive
                        ? "bg-blue-500/15 font-semibold text-blue-600 dark:text-blue-300"
                        : "hover:bg-slate-500/10"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openFile(file.path)}
                      className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                    >
                      {file.kind === "code" ? (
                        <Code2 className="h-3 w-3 shrink-0 text-sky-500" />
                      ) : file.kind === "tiff" ? (
                        <FileImage className="h-3 w-3 shrink-0 text-emerald-500" />
                      ) : (
                        <FileText className="h-3 w-3 shrink-0 text-amber-500" />
                      )}
                      <span className="truncate">{file.name}</span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1">
                      {file.gitStatus && (
                        <span
                          className={`font-mono text-[8.5px] font-bold ${
                            file.gitStatus === "M"
                              ? "text-amber-500"
                              : file.gitStatus === "A"
                                ? "text-emerald-500"
                                : "text-sky-500"
                          }`}
                        >
                          {file.gitStatus}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopyRef(file.path)}
                        className="rounded p-0.5 opacity-60 hover:bg-blue-500/20 hover:opacity-100"
                        title={`Copy @${file.path}`}
                      >
                        <AtSign className="h-2.5 w-2.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
              {visibleFiles.length === 0 && (
                <div className={`py-4 text-center text-[10px] ${p.muted}`}>
                  {locale === "zh" ? "无匹配文件" : "No matches"}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 多标签页预览/编辑区 */}
        {showPreview && (
          <div className="flex min-w-0 flex-1 flex-col">
            {/* 标签页栏 */}
            <div className={`lab-scroll flex items-center gap-1 overflow-x-auto border-b px-2 pt-1.5 ${p.divider} ${p.cardBg}`}>
              {openTabs.map((tabPath) => {
                const file = DEMO_FILES.find((f) => f.path === tabPath);
                if (!file) return null;
                const active = tabPath === activePath;
                return (
                  <div
                    key={tabPath}
                    role="button"
                    tabIndex={0}
                    onClick={() => setActivePath(tabPath)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setActivePath(tabPath);
                    }}
                    className={`flex shrink-0 cursor-pointer items-center gap-1.5 rounded-t-md border-t border-x px-2.5 py-1 text-[10px] transition-colors ${
                      active
                        ? `${p.elevatedBg} border-b-transparent font-semibold`
                        : "border-transparent opacity-65 hover:opacity-100"
                    }`}
                  >
                    <span>{file.name}</span>
                    {tabPath === "src/analyzer.py" && dirtyCode && (
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    )}
                    <button
                      type="button"
                      onClick={(e) => closeTab(e, tabPath)}
                      className="rounded hover:bg-slate-500/20"
                      aria-label={`Close ${file.name}`}
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* 工具子栏 */}
            <div className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 ${p.divider}`}>
              <span className="truncate font-mono text-[10px] font-medium">
                {activeFile.path}
              </span>
              <div className="flex items-center gap-1.5">
                {activeFile.kind === "code" && (
                  <>
                    <button
                      type="button"
                      onClick={() => setDiffMode((v) => !v)}
                      className={`rounded border px-2 py-0.5 text-[9.5px] font-semibold ${
                        diffMode ? "border-amber-500 bg-amber-500/15 text-amber-500" : p.pillIdle
                      }`}
                    >
                      {diffMode ? (locale === "zh" ? "查看源码" : "Source") : "Diff"}
                    </button>
                    {!diffMode && (
                      <button
                        type="button"
                        onClick={handleSaveCode}
                        className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-0.5 text-[9.5px] font-semibold text-white hover:bg-blue-500"
                      >
                        <Save className="h-2.5 w-2.5" />
                        <span>⌘S</span>
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => handleCopyRef(activeFile.path)}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[9.5px] font-semibold ${p.pillIdle}`}
                >
                  <AtSign className="h-2.5 w-2.5" />
                  <span>{locale === "zh" ? "引用" : "Cite"}</span>
                </button>
              </div>
            </div>

            {/* 文件内容预览体 */}
            <div className="lab-scroll flex-1 overflow-auto p-3 text-xs">
              {activeFile.kind === "markdown" && (
                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-bold">
                      Interferometry Phase Retrieval Notes
                    </h4>
                    <p className={`mt-1 text-[10.5px] ${p.muted}`}>
                      {locale === "zh"
                        ? "离线 KaTeX 数学公式、内联光路 SVG 与 GFM 校准表："
                        : "Offline KaTeX equations, inline optical SVG, and GFM calibration table:"}
                    </p>
                  </div>

                  <div className={`rounded-lg border p-2.5 text-center font-serif text-sm italic ${p.cardBg}`}>
                    φ(x, y) = atan2(I₃ − I₁, I₀ − I₂), &nbsp;&nbsp; ΔW = (λ / 2π) φ
                  </div>

                  {/* 内联光路 SVG */}
                  <div className={`rounded-lg border p-2.5 ${p.cardBg}`}>
                    <svg viewBox="0 0 420 92" className="h-20 w-full">
                      <rect x="8" y="28" width="84" height="36" rx="8" fill="#2563eb" />
                      <text x="50" y="50" fill="white" fontSize="10" textAnchor="middle" fontWeight="600">
                        He-Ne 632.8nm
                      </text>
                      <line x1="92" y1="46" x2="178" y2="46" stroke="#ef4444" strokeWidth="2.5" />
                      <rect x="178" y="26" width="28" height="40" rx="4" fill="#0ea5e9" fillOpacity="0.25" stroke="#0ea5e9" strokeWidth="2" />
                      <line x1="178" y1="26" x2="206" y2="66" stroke="#0ea5e9" strokeWidth="2" />
                      <line x1="206" y1="46" x2="282" y2="46" stroke="#ef4444" strokeWidth="2.5" />
                      <rect x="282" y="22" width="10" height="48" rx="2" fill="#3b82f6" />
                      <line x1="292" y1="46" x2="328" y2="46" stroke="#10b981" strokeWidth="2" strokeDasharray="4 3" />
                      <rect x="328" y="28" width="84" height="36" rx="8" fill="#10b981" />
                      <text x="370" y="50" fill="white" fontSize="10" textAnchor="middle" fontWeight="600">
                        CMOS 16-bit
                      </text>
                    </svg>
                  </div>

                  <div className={`overflow-hidden rounded-lg border text-[10px] ${p.cardBg}`}>
                    <div className={`grid grid-cols-4 border-b px-2.5 py-1.5 font-semibold ${p.divider}`}>
                      <span>Channel</span>
                      <span>λ (nm)</span>
                      <span>RMS</span>
                      <span>Status</span>
                    </div>
                    <div className="grid grid-cols-4 px-2.5 py-1 font-mono">
                      <span>CH-01</span>
                      <span>632.8</span>
                      <span>0.012 λ</span>
                      <span className="text-emerald-500">Passed</span>
                    </div>
                    <div className={`grid grid-cols-4 border-t px-2.5 py-1 font-mono ${p.divider}`}>
                      <span>CH-02</span>
                      <span>532.0</span>
                      <span>0.018 λ</span>
                      <span className="text-emerald-500">Passed</span>
                    </div>
                  </div>
                </div>
              )}

              {activeFile.kind === "code" && diffMode && (
                <div className="overflow-hidden rounded-lg border border-slate-700 bg-[#0d1117] font-mono text-[10px]">
                  <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-slate-300">
                    <span>@@ -10,4 +10,19 @@ {activeFile.path}</span>
                    <span className="text-emerald-400">+16 <span className="text-rose-400">-1</span></span>
                  </div>
                  <div className="bg-rose-500/20 px-3 py-0.5 text-rose-300">
                    - return rho
                  </div>
                  <div className="bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
                    + ny, nx = wrapped.shape
                  </div>
                  <div className="bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
                    + denom = 2.0 * (np.cos(np.pi * kx / nx) + np.cos(np.pi * ky / ny) - 2.0)
                  </div>
                  <div className="bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
                    + phi_hat = dctn(rho, norm=&quot;ortho&quot;) / denom
                  </div>
                  <div className="bg-emerald-500/15 px-3 py-0.5 text-emerald-300">
                    + return idctn(phi_hat, norm=&quot;ortho&quot;)
                  </div>
                </div>
              )}

              {activeFile.kind === "code" && !diffMode && (
                <textarea
                  value={codeContent}
                  onChange={(e) => {
                    setCodeContent(e.target.value);
                    setDirtyCode(true);
                  }}
                  onKeyDown={(e) => {
                    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
                      e.preventDefault();
                      handleSaveCode();
                    }
                  }}
                  rows={12}
                  spellCheck={false}
                  className="h-60 w-full resize-none rounded-lg border border-slate-700/70 bg-[#0d1117] p-2.5 font-mono text-[10px] leading-relaxed text-sky-200 outline-none focus:border-blue-500"
                />
              )}

              {activeFile.kind === "pdf" && (
                <div className={`space-y-2.5 rounded-lg border p-3 ${p.cardBg}`}>
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-semibold text-rose-500">PyMuPDF · Page 1 / 3</span>
                    <span className={`font-mono ${p.muted}`}>calibration-report.pdf</span>
                  </div>
                  <div className={`rounded-md border p-3 ${p.elevatedBg}`}>
                    <div className="text-[11px] font-bold">Phase-Shifting Interferometry Verification</div>
                    <p className={`mt-1 text-[10px] leading-relaxed ${p.muted}`}>
                      {locale === "zh"
                        ? "基于 16-bit CMOS 干涉图像采集，2D DCT 泊松解包裹经过 25 轮校准迭代后 RMS 波前残差降至 0.012 λ，优于 0.015 λ 指标。"
                        : "Across 25 calibration steps on 16-bit CMOS interferograms, 2D DCT unwrapping converged to 0.012 λ RMS (spec ≤ 0.015 λ)."}
                    </p>
                    <div className="mt-2.5 flex items-end gap-2 h-14">
                      {[98.4, 96.1, 93.7, 97.2, 95.8].map((pct, i) => (
                        <div key={i} className="flex flex-1 flex-col items-center gap-1">
                          <div
                            className="w-full rounded-t bg-gradient-to-t from-blue-600 to-cyan-400"
                            style={{ height: `${Math.round((pct - 85) * 3.4)}px` }}
                          />
                          <span className="font-mono text-[8.5px]">CH-{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeFile.kind === "tiff" && (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
                    <span className="font-semibold text-emerald-500">
                      16-bit TIFF · {locale === "zh" ? "自动归一化干涉条纹" : "Auto-normalized Interferogram"}
                    </span>
                    <div className="flex items-center gap-1">
                      {[0, 1, 2, 3].map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => setTiffFrame(f)}
                          className={`rounded border px-2 py-0.5 font-mono text-[9.5px] font-semibold ${
                            tiffFrame === f
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : p.pillIdle
                          }`}
                        >
                          F{f + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  <TiffFringeCanvas frame={tiffFrame} />
                  <p className={`text-[10px] ${p.muted}`}>
                    {locale === "zh"
                      ? `当前相移帧：F${tiffFrame + 1} / 4（δ = ${tiffFrame * 90}°）。点击上方按钮实时切换四步相移干涉图。`
                      : `Active frame: F${tiffFrame + 1} / 4 (δ = ${tiffFrame * 90}°). Click buttons above to step phase-shifted frames.`}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
