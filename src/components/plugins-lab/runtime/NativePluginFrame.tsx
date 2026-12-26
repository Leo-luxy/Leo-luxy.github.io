"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { PluginTabSlug, SimTheme } from "../types";
import { getMcpHostContext, getSidecarThemeVars } from "./hostTheme";
import type { AgentEventEmitter, PluginRuntimeController } from "./types";
import { createMissionControlRuntime } from "./mockMissionControl";
import { createPaperArenaRuntime } from "./mockPaperArena";
import { createColabStudioRuntime } from "./mockColabStudio";
import { createFlowStudioRuntime } from "./mockFlowStudio";
import { createQuotaMonitorRuntime } from "./mockQuotaMonitor";
import { createBetterSidebarRuntime } from "./mockBetterSidebar";

const SIDECAR_SLUGS = new Set<PluginTabSlug>(["agy-quota-monitor", "agy-better-sidebar"]);

interface NativePluginFrameProps {
  slug: PluginTabSlug;
  simTheme: SimTheme;
  resetKey: number;
  onAgentEvent: AgentEventEmitter;
}

function createController(
  slug: PluginTabSlug,
  onAgentEvent: AgentEventEmitter
): PluginRuntimeController {
  switch (slug) {
    case "agy-mission-control":
      return createMissionControlRuntime(onAgentEvent);
    case "agy-paper-arena":
      return createPaperArenaRuntime(onAgentEvent);
    case "agy-colab-studio":
      return createColabStudioRuntime(onAgentEvent);
    case "agy-flow-studio":
      return createFlowStudioRuntime(onAgentEvent);
    case "agy-quota-monitor":
      return createQuotaMonitorRuntime();
    case "agy-better-sidebar":
      return createBetterSidebarRuntime(onAgentEvent);
  }
}

/**
 * 同源真实插件 UI 宿主 iframe + 协议级 Antigravity Host Bridge
 * - 对 4 款 MCP App：直接加载真实 dist/app.html，模拟 MCP-Apps JSON-RPC 2.0 协议
 * - 对 2 款 Sidecar：直接加载真实 index.html + styles.css + app.js，响应 window.sidecar.fetch
 */
export function NativePluginFrame({
  slug,
  simTheme,
  resetKey,
  onAgentEvent,
}: NativePluginFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const eventEmitterRef = useRef(onAgentEvent);
  const themeRef = useRef(simTheme);
  const [loaded, setLoaded] = useState(false);

  eventEmitterRef.current = onAgentEvent;
  themeRef.current = simTheme;

  const isSidecar = SIDECAR_SLUGS.has(slug);

  const src = useMemo(() => {
    if (isSidecar) {
      return `/plugins-runtime/${slug}/index.html?theme=${simTheme}&r=${resetKey}`;
    }
    return `/plugins-runtime/${slug}/app.html?r=${resetKey}`;
    // Sidecar 仅在 slug / resetKey 变化时重建 iframe，主题切换通过 postMessage 实时无闪更新
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, resetKey, isSidecar]);

  const controllerRef = useRef<PluginRuntimeController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = createController(slug, (ev) => eventEmitterRef.current(ev));
  }

  // 当 slug 或 resetKey 变化时重建内存状态机
  useEffect(() => {
    controllerRef.current = createController(slug, (ev) => eventEmitterRef.current(ev));
    setLoaded(false);
  }, [slug, resetKey]);

  // 实时同步深浅色主题到已加载的 iframe
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    if (isSidecar) {
      win.postMessage(
        {
          type: "agy-sidecar-theme",
          theme: simTheme,
          vars: getSidecarThemeVars(simTheme),
        },
        "*"
      );
    } else {
      win.postMessage(
        {
          jsonrpc: "2.0",
          method: "ui/notifications/host-context-changed",
          params: getMcpHostContext(simTheme),
        },
        "*"
      );
    }
  }, [simTheme, isSidecar, loaded]);

  // 注册严格来源校验的消息桥接器
  useEffect(() => {
    const onMessage = async (event: MessageEvent) => {
      const win = iframeRef.current?.contentWindow;
      if (!win || event.source !== win) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      const ctrl = controllerRef.current;
      if (!ctrl) return;

      // ---- Sidecar Bridge ----
      if (data.type === "agy-sidecar-fetch" && data.reqId && ctrl.handleSidecarFetch) {
        try {
          const res = await ctrl.handleSidecarFetch(
            String(data.url || ""),
            String(data.method || "GET"),
            typeof data.body === "string" ? data.body : undefined
          );
          win.postMessage(
            {
              type: "agy-sidecar-response",
              reqId: data.reqId,
              ...res,
            },
            "*"
          );
        } catch (err) {
          win.postMessage(
            {
              type: "agy-sidecar-response",
              reqId: data.reqId,
              status: 500,
              contentType: "application/json; charset=utf-8",
              body: JSON.stringify({ error: String((err as Error)?.message || err) }),
            },
            "*"
          );
        }
        return;
      }

      if (data.type === "agy-sidecar-action" && data.action === "toggleAuxPane") {
        const uri = String(data.params?.uri || "");
        eventEmitterRef.current({
          toolBadge: "toggleAuxPane · fileView",
          text: {
            en: `Opened native file preview tab for ${uri.replace(/^file:\/\//, "")}.`,
            zh: `已在 Antigravity 原生标签页打开预览：${uri.replace(/^file:\/\//, "")}`,
          },
        });
        return;
      }

      // ---- MCP-Apps JSON-RPC 2.0 Bridge ----
      if (data.jsonrpc !== "2.0") return;
      const id = data.id;
      const method = String(data.method || "");
      const params = (data.params && typeof data.params === "object" ? data.params : {}) as Record<
        string,
        unknown
      >;

      // 通知类消息无需响应
      if (id === undefined || id === null) {
        return;
      }

      const reply = (result: unknown) => {
        win.postMessage({ jsonrpc: "2.0", id, result }, "*");
      };

      if (method === "ui/initialize") {
        reply({
          protocolVersion: "2026-01-26",
          hostInfo: { name: "Antigravity Web Workbench", version: "2.0.0" },
          hostCapabilities: {
            openLinks: {},
            serverTools: { listChanged: false },
            logging: {},
            message: { text: {} },
            updateModelContext: { text: {}, structuredContent: {} },
          },
          hostContext: getMcpHostContext(themeRef.current),
        });
        return;
      }

      if (method === "ping" || method === "ui/open-link" || method === "ui/update-model-context") {
        reply({});
        return;
      }

      if (method === "tools/call" && ctrl.handleMcpTool) {
        const toolName = String(params.name || "");
        const toolArgs = (
          params.arguments && typeof params.arguments === "object" ? params.arguments : {}
        ) as Record<string, unknown>;
        try {
          const result = await ctrl.handleMcpTool(toolName, toolArgs);
          reply(result);
        } catch (err) {
          reply({
            isError: true,
            content: [{ type: "text", text: String((err as Error)?.message || err) }],
          });
        }
        return;
      }

      if (method === "ui/message") {
        const res = ctrl.handleMcpMessage
          ? await ctrl.handleMcpMessage(params)
          : { isError: false, _meta: { conversationId: "demo-conv" } };
        reply({
          isError: Boolean(res.isError),
          _meta: res._meta || { conversationId: "demo-conv" },
        });
        if (res.pushToolResult) {
          window.setTimeout(() => {
            win.postMessage(
              {
                jsonrpc: "2.0",
                method: "ui/notifications/tool-result",
                params: res.pushToolResult,
              },
              "*"
            );
          }, 120);
        }
        return;
      }

      if (method === "com.google.antigravity/toggle-aux-pane") {
        ctrl.handleAuxAction?.(params);
        reply({ ok: true, isError: false });
        return;
      }

      // 兜底返回空成功对象，防止未预期方法报错阻塞界面
      reply({});
    };

    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return (
    <div className="relative flex h-full w-full flex-1 flex-col overflow-hidden">
      {!loaded && (
        <div
          className={`absolute inset-0 z-10 flex items-center justify-center text-xs ${
            simTheme === "dark" ? "bg-[#0f1117] text-slate-400" : "bg-[#f6f8fb] text-slate-500"
          }`}
        >
          正在加载同源真实插件界面…
        </div>
      )}
      <iframe
        key={`${slug}-${resetKey}`}
        ref={iframeRef}
        src={src}
        title={`${slug} live runtime`}
        onLoad={() => setLoaded(true)}
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
        className="h-full w-full flex-1 border-0 bg-transparent"
      />
    </div>
  );
}
