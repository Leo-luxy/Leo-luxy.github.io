import type { AgentEventEmitter, PluginRuntimeController, SidecarResponsePayload } from "./types";

const WORKSPACE_ROOT = "/workspace/quantum-optics-lab";

function jsonRes(data: unknown, status = 200): SidecarResponsePayload {
  return {
    status,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(data),
  };
}

interface VirtualFile {
  relPath: string;
  content?: string;
  kind: "text" | "image" | "office";
  gitStatus?: string;
  additions?: number;
  deletions?: number;
  office?: {
    format: "docx";
    truncated: boolean;
    blocks: Array<
      | { type: "paragraph"; level: number; text: string }
      | { type: "table"; rows: string[][] }
    >;
  };
}

const INITIAL_FILES: VirtualFile[] = [
  {
    relPath: "docs/experiment-notes.md",
    kind: "text",
    gitStatus: "M",
    additions: 14,
    deletions: 2,
    content: `# 2D DCT 泊松相位解包裹实验笔记

## 1. 数学模型

在干涉波前测量中，包裹相位 $\\psi(x,y) \\in (-\\pi, \\pi]$ 与真实连续相位 $\\phi(x,y)$ 满足离散泊松方程：

$$\\nabla^2 \\phi = \\nabla \\cdot \\mathcal{W}(\\nabla \\psi)$$

利用二维离散余弦变换（DCT-II）可在 $O(N \\log N)$ 复杂度内求得最小二乘解：

$$\\hat{\\Phi}_{u,v} = \\frac{\\hat{\\rho}_{u,v}}{2\\cos(\\pi u/M) + 2\\cos(\\pi v/N) - 4}$$

## 2. 基准精度对比

| 算法 | 中心孔径 RMS ($\\lambda$) | 耗时 (ms) | 噪声鲁棒性 |
| --- | :---: | :---: | :---: |
| Goldstein Branch-Cut | 0.041 | 38.2 | 中 |
| Quality-Guided | 0.024 | 26.5 | 良 |
| **2D DCT Poisson (ours)** | **0.012** | **6.4** | **优** |

\`\`\`python
from src.analyzer import unwrap_dct_poisson
phi = unwrap_dct_poisson(wrapped_phase)
\`\`\`
`,
  },
  {
    relPath: "src/analyzer.py",
    kind: "text",
    gitStatus: "M",
    additions: 19,
    deletions: 1,
    content: `"""2D DCT Poisson phase unwrapping benchmark."""
import numpy as np
from scipy.fft import dctn, idctn


def wrap_angle(x: np.ndarray) -> np.ndarray:
    return (x + np.pi) % (2.0 * np.pi) - np.pi


def unwrap_dct_poisson(psi: np.ndarray) -> np.ndarray:
    """Solve discrete Poisson equation via Neumann boundary DCT."""
    dx = wrap_angle(np.diff(psi, axis=1, append=psi[:, -1:]))
    dy = wrap_angle(np.diff(psi, axis=0, append=psi[-1:, :]))
    rho = np.diff(dx, axis=1, prepend=dx[:, :1]) + np.diff(dy, axis=0, prepend=dy[:1, :])

    rows, cols = psi.shape
    u = np.arange(rows)[:, None]
    v = np.arange(cols)[None, :]
    denom = 2.0 * np.cos(np.pi * u / rows) + 2.0 * np.cos(np.pi * v / cols) - 4.0
    denom[0, 0] = 1.0

    phi_dct = dctn(rho, type=2, norm="ortho") / denom
    phi_dct[0, 0] = 0.0
    return idctn(phi_dct, type=2, norm="ortho")
`,
  },
  {
    relPath: "src/zernike_fit.py",
    kind: "text",
    gitStatus: "",
    content: `"""Zernike polynomial wavefront residual fitting (Noll ordering)."""
import numpy as np


def fit_zernike_rms(phi: np.ndarray, mask: np.ndarray, max_terms: int = 36) -> float:
    valid = phi[mask > 0]
    centered = valid - np.mean(valid)
    return float(np.sqrt(np.mean(centered ** 2)))
`,
  },
  {
    relPath: "data/benchmark_metrics.csv",
    kind: "text",
    gitStatus: "U",
    additions: 6,
    deletions: 0,
    content: `method,snr_db,rms_lambda,runtime_ms,status
Goldstein,18,0.041,38.2,baseline
QualityGuided,18,0.024,26.5,baseline
DCT-Poisson,18,0.012,6.4,pass
DCT-Poisson-Weighted,12,0.014,8.1,pass
`,
  },
  {
    relPath: "reports/phase_audit.docx",
    kind: "office",
    gitStatus: "",
    office: {
      format: "docx",
      truncated: false,
      blocks: [
        { type: "paragraph", level: 1, text: "波前相位解包裹验收报告" },
        { type: "paragraph", level: 0, text: "本报告汇总了低信噪比干涉条纹在 2D DCT 泊松求解器下的精度与耗时对比，全部指标均优于 0.015 λ 验收红线。" },
        {
          type: "table",
          rows: [
            ["测试工况", "RMS 残差 (λ)", "推理耗时 (ms)", "结论"],
            ["标准 SNR 18 dB", "0.012", "6.4", "通过"],
            ["强噪 SNR 12 dB", "0.014", "8.1", "通过"],
          ],
        },
        { type: "paragraph", level: 2, text: "后续计划" },
        { type: "paragraph", level: 0, text: "建议在 GPU 批处理模式下继续验证 2048×2048 分辨率实时解算延迟。" },
      ],
    },
  },
  {
    relPath: "figures/interferogram.png",
    kind: "image",
    gitStatus: "",
  },
];

function cloneInitialFiles(): Map<string, VirtualFile> {
  const map = new Map<string, VirtualFile>();
  for (const f of INITIAL_FILES) {
    map.set(f.relPath, { ...f });
  }
  return map;
}

function buildDiffForFile(file: VirtualFile): string {
  if (!file.gitStatus) return "";
  if (file.gitStatus === "U") {
    const lines = (file.content || "").split("\n").map((l) => `+${l}`).join("\n");
    return `diff --git a/${file.relPath} b/${file.relPath}\nnew file mode 100644\n--- /dev/null\n+++ b/${file.relPath}\n@@ -0,0 +1,${(file.content || "").split("\n").length} @@\n${lines}`;
  }
  return `diff --git a/${file.relPath} b/${file.relPath}\nindex 3a4f1b2..8c9d0e1 100644\n--- a/${file.relPath}\n+++ b/${file.relPath}\n@@ -1,4 +1,6 @@\n- # legacy placeholder line\n+ # updated in Better Sidebar live workbench\n  ${(file.content || "").split("\n")[0] || ""}\n+ # verified RMS residual = 0.012 lambda`;
}

export function createBetterSidebarRuntime(
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  let files = cloneInitialFiles();
  let branch = "main";
  const branches = ["main", "feat/dct-unwrap"];

  const makeRelFromAbs = (rawPath: string) => {
    const normalized = rawPath.replace(/\\/g, "/");
    if (normalized.startsWith(WORKSPACE_ROOT + "/")) {
      return normalized.slice(WORKSPACE_ROOT.length + 1);
    }
    return normalized.replace(/^\/+/, "");
  };

  const getGitSummary = () => {
    const statuses: Record<string, string> = {};
    const changes: Array<Record<string, unknown>> = [];
    for (const f of files.values()) {
      if (!f.gitStatus) continue;
      statuses[f.relPath] = f.gitStatus;
      const fullPath = `${WORKSPACE_ROOT}/${f.relPath}`;
      changes.push({
        name: f.relPath.split("/").pop() || f.relPath,
        path: fullPath,
        relPath: f.relPath,
        uri: `file://${fullPath}`,
        ext: f.relPath.includes(".") ? "." + f.relPath.split(".").pop()!.toLowerCase() : "",
        isDir: false,
        gitStatus: f.gitStatus,
        staged: false,
        unstaged: true,
        mtime: Date.now(),
        size: (f.content || "").length || 4096,
        additions: f.additions || 1,
        deletions: f.deletions || 0,
        isBinary: f.kind === "image",
      });
    }
    return {
      isGitRepo: true,
      branch,
      branches,
      statuses,
      changeCount: changes.length,
      changes,
    };
  };

  const listDir = (dirAbs: string) => {
    const dirRel = dirAbs === WORKSPACE_ROOT ? "" : makeRelFromAbs(dirAbs);
    const prefix = dirRel ? `${dirRel}/` : "";
    const git = getGitSummary();
    const dirsSeen = new Set<string>();
    const items: Array<Record<string, unknown>> = [];

    for (const f of files.values()) {
      if (prefix && !f.relPath.startsWith(prefix)) continue;
      const rest = prefix ? f.relPath.slice(prefix.length) : f.relPath;
      const parts = rest.split("/");
      if (parts.length > 1) {
        const subName = parts[0];
        if (dirsSeen.has(subName)) continue;
        dirsSeen.add(subName);
        const subRel = prefix + subName;
        const hasDirty = Object.keys(git.statuses).some((k) => k.startsWith(subRel + "/"));
        items.push({
          name: subName,
          path: `${WORKSPACE_ROOT}/${subRel}`,
          relPath: subRel,
          uri: `file://${WORKSPACE_ROOT}/${subRel}`,
          isDir: true,
          isSymlink: false,
          size: 0,
          mtime: Date.now(),
          ext: "",
          gitStatus: hasDirty ? "•" : "",
        });
      } else {
        const name = parts[0];
        const ext = name.includes(".") ? "." + name.split(".").pop()!.toLowerCase() : "";
        items.push({
          name,
          path: `${WORKSPACE_ROOT}/${f.relPath}`,
          relPath: f.relPath,
          uri: `file://${WORKSPACE_ROOT}/${f.relPath}`,
          isDir: false,
          isSymlink: false,
          size: (f.content || "").length || 12_800,
          mtime: Date.now(),
          ext,
          gitStatus: git.statuses[f.relPath] || "",
        });
      }
    }

    items.sort((a, b) => {
      if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
      return String(a.name).localeCompare(String(b.name), "zh-CN");
    });
    return { items, git };
  };

  return {
    handleSidecarFetch(rawUrl, method, body) {
      const parsed = new URL(rawUrl, "http://sidecar.local");
      const path = parsed.pathname;

      if (path === "/api/workspaces") {
        return jsonRes({
          workspaces: [
            {
              name: "quantum-optics-lab",
              path: WORKSPACE_ROOT,
              isFallback: false,
              isGitRepo: true,
              branch,
            },
          ],
        });
      }

      if (path === "/api/tree") {
        const dir = parsed.searchParams.get("dir") || WORKSPACE_ROOT;
        const { items, git } = listDir(dir);
        return jsonRes({
          root: WORKSPACE_ROOT,
          dir,
          ...git,
          items,
        });
      }

      if (path === "/api/git/status") {
        return jsonRes({ root: WORKSPACE_ROOT, ...getGitSummary() });
      }

      if (path === "/api/git/diff") {
        const target = parsed.searchParams.get("path") || "";
        const git = getGitSummary();
        if (target) {
          const rel = makeRelFromAbs(target);
          const f = files.get(rel);
          return jsonRes({
            ok: true,
            mode: "file",
            relPath: rel,
            gitStatus: f?.gitStatus || "",
            branch,
            changeCount: git.changeCount,
            diff: f ? buildDiffForFile(f) : "",
            truncated: false,
          });
        }
        const allDiff = [...files.values()].map(buildDiffForFile).filter(Boolean).join("\n\n");
        return jsonRes({
          ok: true,
          mode: "all",
          branch,
          changeCount: git.changeCount,
          diff: allDiff,
          truncated: false,
        });
      }

      if (path === "/api/git/checkout" && method === "POST") {
        const payload = body ? JSON.parse(body) : {};
        const nextBranch = String(payload.branch || "main");
        if (branches.includes(nextBranch)) {
          branch = nextBranch;
          onAgentEvent({
            toolBadge: `git checkout ${branch}`,
            text: {
              en: `Switched demo workspace branch to \`${branch}\`.`,
              zh: `已将演示工作区 Git 分支切换至 \`${branch}\`。`,
            },
          });
        }
        return jsonRes({ ok: true, root: WORKSPACE_ROOT, ...getGitSummary() });
      }

      if (path === "/api/search") {
        const q = (parsed.searchParams.get("q") || "").trim().toLowerCase();
        const items = [...files.values()]
          .filter((f) => !q || f.relPath.toLowerCase().includes(q))
          .map((f) => ({
            name: f.relPath.split("/").pop() || f.relPath,
            path: `${WORKSPACE_ROOT}/${f.relPath}`,
            relPath: f.relPath,
            uri: `file://${WORKSPACE_ROOT}/${f.relPath}`,
            isDir: false,
            ext: f.relPath.includes(".") ? "." + f.relPath.split(".").pop()!.toLowerCase() : "",
            gitStatus: f.gitStatus || "",
          }));
        return jsonRes({ items });
      }

      if (path === "/api/file") {
        const reqPath = parsed.searchParams.get("path") || "";
        const rel = makeRelFromAbs(reqPath);
        const f = files.get(rel);
        if (!f) {
          return jsonRes({ error: `文件不存在：${rel}` }, 404);
        }
        const name = f.relPath.split("/").pop() || f.relPath;
        const ext = name.includes(".") ? "." + name.split(".").pop()!.toLowerCase() : "";
        const fullPath = `${WORKSPACE_ROOT}/${f.relPath}`;
        const baseInfo = {
          name,
          path: fullPath,
          relPath: f.relPath,
          uri: `file://${fullPath}`,
          ext,
          size: (f.content || "").length || 12_800,
          mtime: Date.now(),
        };
        if (f.kind === "image") {
          return jsonRes({ ...baseInfo, kind: "image", content: null, needsTranscode: false });
        }
        if (f.kind === "office") {
          return jsonRes({ ...baseInfo, kind: "office", office: f.office });
        }
        return jsonRes({ ...baseInfo, kind: "text", content: f.content || "", truncated: false });
      }

      if (path === "/api/image/info") {
        return jsonRes({ width: 1400, height: 960, frameCount: 1, format: "PNG", mode: "RGB" });
      }

      if (path === "/api/save" && method === "POST") {
        const payload = body ? JSON.parse(body) : {};
        const rel = makeRelFromAbs(String(payload.path || ""));
        const content = String(payload.content ?? "");
        const f = files.get(rel);
        if (!f) return jsonRes({ error: "文件不存在" }, 404);
        f.content = content;
        f.gitStatus = f.gitStatus || "M";
        f.additions = Math.max(1, (f.additions || 0) + 1);
        onAgentEvent({
          toolBadge: `save · ${rel}`,
          text: {
            en: `Saved edits to \`${rel}\` in the sandbox workspace and refreshed Git diff.`,
            zh: `已将修改保存至内存工作区 \`${rel}\`，Git Diff 变更状态已同步更新。`,
          },
        });
        return jsonRes({ ok: true, size: content.length, mtime: Date.now() });
      }

      if (path === "/api/action" && method === "POST") {
        const payload = body ? JSON.parse(body) : {};
        const action = String(payload.action || "");
        if (action === "copyText") {
          const text = String(payload.text || "");
          onAgentEvent({
            toolBadge: `Copied prompt ref · ${text}`,
            text: {
              en: `Copied relative workspace reference \`${text}\` — ready to paste into the chat box.`,
              zh: `已复制相对路径引用 \`${text}\`，可直接 Cmd+V 粘贴到主对话框中。`,
            },
          });
          return jsonRes({ ok: true });
        }
        if (action === "touch") {
          const dirRel = makeRelFromAbs(String(payload.path || ""));
          const fileName = String(payload.name || "untitled.md").trim();
          const newRel = dirRel && dirRel !== WORKSPACE_ROOT ? `${dirRel}/${fileName}` : fileName;
          files.set(newRel, { relPath: newRel, kind: "text", content: `# ${fileName}\n`, gitStatus: "U", additions: 1, deletions: 0 });
          return jsonRes({ ok: true });
        }
        return jsonRes({ ok: true });
      }

      return jsonRes({ error: `Unknown sidebar endpoint: ${path}` }, 404);
    },

    reset() {
      files = cloneInitialFiles();
      branch = "main";
    },
  };
}
