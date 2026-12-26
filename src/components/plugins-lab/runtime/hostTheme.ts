import type { SimTheme } from "../types";

const FONT_SANS =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const FONT_MONO =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export function getMcpStyleVariables(theme: SimTheme): Record<string, string> {
  if (theme === "light") {
    return {
      "--color-background-primary": "#f6f8fb",
      "--color-background-secondary": "#ffffff",
      "--color-background-tertiary": "#f1f5f9",
      "--color-text-primary": "#0f172a",
      "--color-text-secondary": "#64748b",
      "--color-text-tertiary": "#94a3b8",
      "--color-border-primary": "#cbd5e1",
      "--color-border-secondary": "#e2e8f0",
      "--color-border-tertiary": "#f1f5f9",
      "--font-sans": FONT_SANS,
      "--font-mono": FONT_MONO,
    };
  }
  return {
    "--color-background-primary": "#0f1117",
    "--color-background-secondary": "#171b24",
    "--color-background-tertiary": "#202634",
    "--color-text-primary": "#f1f5f9",
    "--color-text-secondary": "#94a3b8",
    "--color-text-tertiary": "#64748b",
    "--color-border-primary": "#334155",
    "--color-border-secondary": "#263041",
    "--color-border-tertiary": "#1e293b",
    "--font-sans": FONT_SANS,
    "--font-mono": FONT_MONO,
  };
}

export function getMcpHostContext(theme: SimTheme) {
  return {
    theme,
    displayMode: "inline" as const,
    availableDisplayModes: ["inline"],
    platform: "web" as const,
    locale: "zh-CN",
    styles: {
      variables: getMcpStyleVariables(theme),
    },
  };
}

export function getSidecarThemeVars(theme: SimTheme): Record<string, string> {
  if (theme === "light") {
    return {
      "--background": "#f6f8fb",
      "--foreground": "#0f172a",
      "--card": "#ffffff",
      "--muted": "#eef2f6",
      "--muted-foreground": "#64748b",
      "--border": "#e2e8f0",
      "--primary": "#2563eb",
      "--primary-foreground": "#ffffff",
      "--font-family": FONT_SANS,
    };
  }
  return {
    "--background": "#0f1117",
    "--foreground": "#f1f5f9",
    "--card": "#171b24",
    "--muted": "#202634",
    "--muted-foreground": "#94a3b8",
    "--border": "#30363d",
    "--primary": "#60a5fa",
    "--primary-foreground": "#0b1220",
    "--font-family": FONT_SANS,
  };
}
