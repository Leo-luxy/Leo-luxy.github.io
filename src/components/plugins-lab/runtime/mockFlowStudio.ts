import type { AgentEventEmitter, PluginRuntimeController } from "./types";

const FLOW_STAGES = [
  { id: "planning", label: "分镜策划" },
  { id: "keyframe", label: "定妆参考" },
  { id: "video", label: "逐镜生成" },
  { id: "editing", label: "剪辑配音" },
  { id: "export", label: "成片导出" },
];

const ASSET_URLS: Record<string, string> = {
  "asset-s1-t1": "/images/projects/agy-flow-studio/demo-shot1_take1.webp",
  "asset-s1-t2": "/images/projects/agy-flow-studio/demo-shot1_take2.webp",
  "asset-s2-t1": "/images/projects/agy-flow-studio/demo-shot2_dial.webp",
};

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function createFlowStudioRuntime(
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  const bytesCache = new Map<string, Uint8Array>();
  let creditsRemaining = 9740;
  let take2Generated = false;
  let shot1State: "review" | "approved" | "rejected" = "review";
  let shot1Asset1DownloadState: "remote_preview" | "downloaded" = "remote_preview";
  let logs = [
    { id: "l1", message: "项目「桌面音响发布片」已创建 · 16:9 · Flow Web", at: new Date(Date.now() - 12 * 60_000).toISOString() },
    { id: "l2", message: "已登记 Shot #1 Take 1 (remote_preview，尚未落盘)", at: new Date(Date.now() - 6 * 60_000).toISOString() },
    { id: "l3", message: "已同步 Flow 积分快照：9,740 / 10,000", at: new Date(Date.now() - 4 * 60_000).toISOString() },
  ];

  const getAssets = () => {
    const base = [
      {
        id: "asset-s1-t1",
        shotId: "shot-1",
        assetType: "image" as const,
        take: 1,
        title: "Shot #1 · Take 1 (桌面音响主景)",
        downloadState: shot1Asset1DownloadState,
        filePath: shot1Asset1DownloadState === "downloaded" ? "/workspace/desk-speaker-launch/shot1_take1.webp" : undefined,
        previewFilePath: "/cache/demo-shot1_take1.webp",
        remoteUrl: "https://labs.google/fx/tools/flow",
        mimeType: "image/webp",
        sizeBytes: 110_144,
        modelUsed: "Flow Web · Nano Banana 3",
        promptUsed: "Minimalist brushed-aluminum desktop speaker on warm walnut desk, golden studio rim light, 16:9 cinema still",
        status: shot1State === "approved" && !take2Generated ? "approved" : "review",
        createdAt: new Date(Date.now() - 6 * 60_000).toISOString(),
      },
      {
        id: "asset-s2-t1",
        shotId: "shot-2",
        assetType: "image" as const,
        take: 1,
        title: "Shot #2 · Take 1 (金属旋钮微距)",
        downloadState: "downloaded" as const,
        filePath: "/workspace/desk-speaker-launch/shot2_dial.webp",
        previewFilePath: "/cache/demo-shot2_dial.webp",
        remoteUrl: "https://labs.google/fx/tools/flow",
        mimeType: "image/webp",
        sizeBytes: 70_524,
        modelUsed: "Flow Web · Nano Banana 3",
        promptUsed: "Macro shot of knurled anodized volume dial with warm amber ring glow, shallow depth of field",
        status: "approved",
        createdAt: new Date(Date.now() - 10 * 60_000).toISOString(),
      },
    ];

    if (take2Generated) {
      base.unshift({
        id: "asset-s1-t2",
        shotId: "shot-1",
        assetType: "image" as const,
        take: 2,
        title: "Shot #1 · Take 2 (香蕉 3 局改对比版)",
        downloadState: "remote_preview" as const,
        filePath: undefined,
        previewFilePath: "/cache/demo-shot1_take2.webp",
        remoteUrl: "https://labs.google/fx/tools/flow",
        mimeType: "image/webp",
        sizeBytes: 106_844,
        modelUsed: "Flow Web · Nano Banana 3 (Inpaint)",
        promptUsed: "Keep speaker geometry identical; brighten acoustic mesh rim & add subtle warm desk bounce light",
        status: shot1State === "approved" ? "approved" : "review",
        createdAt: new Date().toISOString(),
      });
    }

    return base;
  };

  const getSnapshot = () => {
    const assets = getAssets();
    const shots = [
      {
        id: "shot-1",
        order: 1,
        title: "桌面音响主景定妆",
        summary: "胡桃木桌面 + 拉丝铝机身 + 暖金轮廓光，供香蕉 3 局改圈选",
        prompt: "Minimalist brushed-aluminum desktop speaker on warm walnut desk, golden studio rim light, 16:9 cinema still",
        plannedModel: "Flow Web · Nano Banana 3",
        actualModel: "Flow Web · Nano Banana 3",
        durationSec: 4,
        cameraNote: "50mm 缓慢推镜",
        status: shot1State,
        elapsedSec: 18,
        approvedAssetId: shot1State === "approved" ? (take2Generated ? "asset-s1-t2" : "asset-s1-t1") : null,
      },
      {
        id: "shot-2",
        order: 2,
        title: "金属音量旋钮微距",
        summary: "滚花阳极氧化铝旋钮特写，琥珀色光环呼吸微亮",
        prompt: "Macro shot of knurled anodized volume dial with warm amber ring glow, shallow depth of field",
        plannedModel: "Flow Web · Nano Banana 3",
        actualModel: "Flow Web · Nano Banana 3",
        durationSec: 3,
        cameraNote: "85mm 微距横移",
        status: "approved",
        elapsedSec: 14,
        approvedAssetId: "asset-s2-t1",
      },
      {
        id: "shot-3",
        order: 3,
        title: "声波光影收尾镜头",
        summary: "待确认前两镜定妆后由 Veo 3.1 生成动态成片",
        prompt: "Slow pull-back shot of glowing desktop speaker in dusk studio, atmospheric volumetric light, Veo 3.1",
        plannedModel: "Flow Web · Veo 3.1",
        actualModel: null,
        durationSec: 6,
        cameraNote: "35mm 缓拉收尾",
        status: "pending",
        elapsedSec: null,
        approvedAssetId: null,
      },
    ];

    const project = {
      id: "proj-speaker",
      title: "桌面音响发布片 (Demo)",
      theme: "工业设计 · 16:9 产品发布短片",
      aspectRatio: "16:9",
      targetDurationSec: 13,
      engine: "Flow Web",
      liveStatus: {
        stage: "keyframe",
        status: "idle",
        channel: "Flow Web",
        activeModel: "Flow Web · Nano Banana 3",
        actionText: take2Generated
          ? "已生成 Take 2 局改预览，可在舞台开启 A/B 对比"
          : "等待导演在舞台圈选局改或确认下载",
        activeShotId: "shot-1",
        progress: take2Generated ? 65 : 42,
      },
      shots,
      assets,
    };

    return {
      conversationId: "demo-flow-conv",
      activeProjectId: project.id,
      activeProject: project,
      explicitProject: true,
      initialClean: false,
      projects: [
        {
          id: project.id,
          title: project.title,
          aspectRatio: "16:9",
          engine: "Flow Web",
          status: "active",
          stage: "keyframe",
          shotsCount: shots.length,
          approvedCount: shots.filter((s) => s.status === "approved").length,
        },
      ],
      credits: {
        available: true,
        remaining: creditsRemaining,
        total: 10000,
        usedThisCycle: 10000 - creditsRemaining,
        resetDate: "2027-01-01",
        observedAt: new Date().toISOString(),
        source: "browser_observed",
      },
      logs,
      stages: FLOW_STAGES,
    };
  };

  return {
    async handleMcpTool(name, args) {
      if (name === "app_get_state" || name === "app_select_project") {
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }

      if (name === "app_set_shot_decision") {
        const decision = args.decision === "approved" ? "approved" : "rejected";
        if (args.shotId === "shot-1") {
          shot1State = decision;
        }
        logs = [
          {
            id: `l-${Date.now()}`,
            message: `分镜 #1 审片结果：${decision === "approved" ? "定稿通过" : "退回重抽"}`,
            at: new Date().toISOString(),
          },
          ...logs,
        ];
        onAgentEvent({
          toolBadge: `flow_shot_update · ${decision}`,
          text: {
            en: `Shot #1 marked as ${decision}.`,
            zh: `分镜 #1 已标记为「${decision === "approved" ? "定稿通过" : "退回重抽"}」。`,
          },
        });
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }

      if (name === "app_get_asset_chunk") {
        const assetId = String(args.assetId || "");
        const offset = Number(args.offset || 0);
        const chunkSize = Math.min(480_000, Number(args.chunkSize || 420_000));
        const url = ASSET_URLS[assetId];
        if (!url) {
          return { isError: true, content: [{ type: "text", text: "未找到演示素材" }] };
        }
        let bytes = bytesCache.get(assetId);
        if (!bytes) {
          const resp = await fetch(url);
          if (!resp.ok) {
            return { isError: true, content: [{ type: "text", text: `加载演示图失败：HTTP ${resp.status}` }] };
          }
          bytes = new Uint8Array(await resp.arrayBuffer());
          bytesCache.set(assetId, bytes);
        }
        const slice = bytes.subarray(offset, offset + chunkSize);
        const nextOffset = offset + slice.length;
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            assetId,
            mimeType: "image/webp",
            totalBytes: bytes.length,
            offset,
            nextOffset,
            eof: nextOffset >= bytes.length,
            dataBase64: uint8ToBase64(slice),
          },
        };
      }

      if (name === "app_save_annotation") {
        const count = Array.isArray(args.regions) ? args.regions.length : 0;
        logs = [
          {
            id: `l-${Date.now()}`,
            message: `已保存香蕉 3 视觉选区标注（${count} 个区域）`,
            at: new Date().toISOString(),
          },
          ...logs,
        ];
        return {
          content: [{ type: "text", text: "ok" }],
          structuredContent: {
            annotationResult: {
              ok: true,
              projectId: "proj-speaker",
              annotatedPath: "/cache/annotated_shot1.png",
              maskPath: "/cache/mask_shot1.png",
              regionsCount: count,
            },
            dashboard: getSnapshot(),
          },
        };
      }

      if (name === "app_update_credits_manual") {
        if (typeof args.remaining === "number" && Number.isFinite(args.remaining)) {
          creditsRemaining = Math.max(0, Math.round(args.remaining));
        }
        return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
      }

      return { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() };
    },

    handleMcpMessage(params) {
      const contentArr = Array.isArray(params.content) ? params.content : [];
      const text = contentArr
        .map((c: any) => (typeof c?.text === "string" ? c.text : ""))
        .join("\n");

      if (text.includes("确认") && text.includes("下载")) {
        shot1Asset1DownloadState = "downloaded";
        logs = [
          { id: `l-${Date.now()}`, message: "已确认并标记 Shot #1 为本地已下载", at: new Date().toISOString() },
          ...logs,
        ];
        onAgentEvent({
          toolBadge: "flow_mark_downloaded · Local Disk Saved",
          text: {
            en: "Marked Shot #1 asset as downloaded to local workspace.",
            zh: "已确认预览可用并升级资产状态为「已下载到本地工作区」。",
          },
        });
      } else {
        take2Generated = true;
        creditsRemaining = Math.max(0, creditsRemaining - 40);
        logs = [
          { id: `l-${Date.now()}`, message: "香蕉 3 局改完成，已推送 Take 2 在线预览 (-40 积分)", at: new Date().toISOString() },
          ...logs,
        ];
        onAgentEvent({
          toolBadge: "Flow Web · Nano Banana 3 · Take 2 Ready",
          text: {
            en: "Applied your local canvas annotations and registered Shot #1 Take 2 (`remote_preview`). Toggle A/B split compare on the stage!",
            zh: "已根据你在画布上的选区指令完成局部重绘，推送了 **Take 2 在线预览**（-40 积分）。点击舞台「A/B 对比」即可拖拽分屏核验！",
          },
        });
      }

      return {
        isError: false,
        _meta: { conversationId: "demo-flow-conv" },
        pushToolResult: { content: [{ type: "text", text: "ok" }], structuredContent: getSnapshot() },
      };
    },

    reset() {
      creditsRemaining = 9740;
      take2Generated = false;
      shot1State = "review";
      shot1Asset1DownloadState = "remote_preview";
    },
  };
}
