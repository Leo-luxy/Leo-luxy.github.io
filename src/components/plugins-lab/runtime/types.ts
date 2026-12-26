import type { LocalizedText } from "@/context/LocaleContext";

export interface AgentEventPayload {
  toolBadge: string;
  text: LocalizedText;
  bullets?: LocalizedText[];
}

export type AgentEventEmitter = (event: AgentEventPayload) => void;

export interface McpToolResponse {
  isError?: boolean;
  content: Array<{ type: "text"; text: string }>;
  structuredContent?: Record<string, unknown>;
}

export interface McpMessageResult {
  isError?: boolean;
  _meta?: Record<string, unknown>;
  /** 可选：收到 ui/message 后立即向 iframe 回推 ui/notifications/tool-result 刷新界面 */
  pushToolResult?: McpToolResponse;
}

export interface SidecarResponsePayload {
  status: number;
  contentType: string;
  body: string;
}

export interface PluginRuntimeController {
  handleMcpTool?: (
    name: string,
    args: Record<string, unknown>
  ) => Promise<McpToolResponse> | McpToolResponse;
  handleMcpMessage?: (
    params: Record<string, unknown>
  ) => Promise<McpMessageResult> | McpMessageResult;
  handleSidecarFetch?: (
    url: string,
    method: string,
    body?: string
  ) => Promise<SidecarResponsePayload> | SidecarResponsePayload;
  handleAuxAction?: (params: Record<string, unknown>) => void;
  reset: () => void;
}
