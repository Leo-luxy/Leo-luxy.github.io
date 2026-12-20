"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Copy,
  Maximize2,
  MessageSquare,
  Minimize2,
  Moon,
  Plus,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { UI_COPY } from "@/data/site";
import { useLocale, type LocalizedText } from "@/context/LocaleContext";
import { useTheme } from "@/context/ThemeContext";
import { dispatchToast } from "./GlobalToast";
import { AgensiIcon, BilibiliIcon, GitHubIcon } from "./SocialIcons";
import {
  formatNowTime,
  getSimPalette,
  PLUGIN_TABS,
  type PluginTabSlug,
  type SimChatMessage,
  type SimTheme,
} from "./plugins-lab/types";
import { MissionControlDemo } from "./plugins-lab/MissionControlDemo";
import { PaperArenaDemo } from "./plugins-lab/PaperArenaDemo";
import { ColabStudioDemo } from "./plugins-lab/ColabStudioDemo";
import { FlowStudioDemo } from "./plugins-lab/FlowStudioDemo";
import { QuotaMonitorDemo } from "./plugins-lab/QuotaMonitorDemo";
import { BetterSidebarDemo } from "./plugins-lab/BetterSidebarDemo";

function isValidSlug(value: string | null): value is PluginTabSlug {
  return PLUGIN_TABS.some((tab) => tab.slug === value);
}

export function PluginSuitePlayground() {
  const { locale, t } = useLocale();
  const { theme: siteTheme } = useTheme();
  const searchParams = useSearchParams();

  const initialParam = searchParams.get("tab");
  const [activeSlug, setActiveSlug] = useState<PluginTabSlug>(
    isValidSlug(initialParam) ? initialParam : "agy-mission-control"
  );
  const [simTheme, setSimTheme] = useState<SimTheme>(siteTheme === "light" ? "light" : "dark");
  const [focusSidebar, setFocusSidebar] = useState(false);

  // 为全部 6 款插件单独保留联动对话记录
  const [messagesBySlug, setMessagesBySlug] = useState<Record<PluginTabSlug, SimChatMessage[]>>(
    () =>
      Object.fromEntries(
        PLUGIN_TABS.map((tab) => [tab.slug, tab.initialMessages])
      ) as Record<PluginTabSlug, SimChatMessage[]>
  );

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const userToggledSimThemeRef = useRef(false);

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (isValidSlug(tabParam) && tabParam !== activeSlug) {
      setActiveSlug(tabParam);
    }
  }, [searchParams, activeSlug]);

  useEffect(() => {
    if (!userToggledSimThemeRef.current) {
      setSimTheme(siteTheme === "light" ? "light" : "dark");
    }
  }, [siteTheme]);

  const activeMeta = PLUGIN_TABS.find((item) => item.slug === activeSlug) || PLUGIN_TABS[0];
  const activeMessages = messagesBySlug[activeSlug] || [];
  const p = getSimPalette(simTheme);

  const handleSelectTab = (slug: PluginTabSlug) => {
    setActiveSlug(slug);
    if (typeof window !== "undefined") {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("tab", slug);
      window.history.replaceState({}, "", nextUrl.toString());
    }
  };

  const handleAgentEvent = useCallback(
    (event: { toolBadge: string; text: LocalizedText; bullets?: LocalizedText[] }) => {
      const newMsg: SimChatMessage = {
        id: `${activeSlug}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "agent",
        toolBadge: event.toolBadge,
        text: event.text,
        bullets: event.bullets,
        time: formatNowTime(),
      };
      setMessagesBySlug((prev) => ({
        ...prev,
        [activeSlug]: [...(prev[activeSlug] || []), newMsg],
      }));
      window.requestAnimationFrame(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    },
    [activeSlug]
  );

  const handleCopyInstall = async () => {
    try {
      await navigator.clipboard.writeText(activeMeta.installCmd);
    } catch {
      // 忽略剪贴板权限拒绝
    }
    dispatchToast(
      locale === "zh" ? "已复制克隆安装命令" : "Install command copied"
    );
  };

  return (
    <div className="pointer-events-auto mx-auto max-w-[1360px] px-4 py-8 sm:py-10">
      {/* 顶部标题与介绍 */}
      <header className="animate-fade-up">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent-light)] px-3 py-1 text-[11px] font-semibold tracking-wider uppercase text-[var(--accent)]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>{t(UI_COPY.pluginsLab.eyebrow)}</span>
        </div>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
          {t(UI_COPY.pluginsLab.title)}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
          {t(UI_COPY.pluginsLab.subtitle)}
        </p>
        <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <span>{t(UI_COPY.pluginsLab.disclaimer)}</span>
        </div>
      </header>

      {/* 6 款插件快速切换 Tabs */}
      <div
        className="mt-6 flex flex-wrap items-center gap-2"
        role="tablist"
        aria-label="Antigravity Plugins"
      >
        {PLUGIN_TABS.map((tab) => {
          const isActive = tab.slug === activeSlug;
          return (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectTab(tab.slug)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm"
                  : "border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--foreground)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
              }`}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-md text-[9.5px] font-bold text-white"
                style={{ backgroundColor: tab.accentColor }}
              >
                {tab.paneBadge}
              </span>
              <span>{tab.shortName}</span>
            </button>
          );
        })}
      </div>

      {/* Antigravity 2.0 三栏桌面壳高保真模拟器 */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-[var(--card-border)] shadow-2xl">
        {/* 模拟器窗口顶栏 */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 ${p.divider} ${
            p.isDark ? "bg-[#090d16] text-slate-200" : "bg-slate-100 text-slate-700"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-rose-500/85" />
              <span className="h-3 w-3 rounded-full bg-amber-400/85" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/85" />
            </div>
            <span className="font-mono text-[11px] font-medium opacity-80">
              Antigravity 2.0 · /workspace/{activeMeta.workspaceName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 模拟器内主题切换 */}
            <button
              type="button"
              onClick={() => {
                userToggledSimThemeRef.current = true;
                setSimTheme((cur) => (cur === "dark" ? "light" : "dark"));
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${p.pillIdle}`}
            >
              {simTheme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>
                {simTheme === "dark"
                  ? locale === "zh"
                    ? "浅色主题"
                    : "Light"
                  : locale === "zh"
                    ? "深色主题"
                    : "Dark"}
              </span>
            </button>

            {/* 视图模式：标准三栏 vs 宽屏聚焦侧边栏 */}
            <button
              type="button"
              onClick={() => setFocusSidebar((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                focusSidebar
                  ? "border-[var(--accent)] bg-[var(--accent-light)] text-[var(--accent)]"
                  : p.pillIdle
              }`}
            >
              {focusSidebar ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>{locale === "zh" ? "标准三栏" : "3-Pane View"}</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>{locale === "zh" ? "宽屏聚焦侧边栏" : "Focus Sidebar"}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* 三栏主体 */}
        <div
          className={`grid min-h-[640px] ${p.shellBg} ${
            focusSidebar
              ? "grid-cols-1"
              : "grid-cols-1 lg:grid-cols-12"
          }`}
        >
          {/* 左栏：项目名与会话导航 */}
          {!focusSidebar && (
            <aside
              className={`hidden flex-col justify-between border-r p-3 lg:col-span-2 lg:flex ${p.divider} ${
                p.isDark ? "bg-[#0a0f1c]" : "bg-slate-50"
              }`}
            >
              <div className="space-y-4">
                <div className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium ${p.cardBg}`}>
                  <Plus className="h-3.5 w-3.5 opacity-70" />
                  <span>New Conversation</span>
                </div>

                <div>
                  <div className={`px-2 text-[10px] font-semibold uppercase tracking-wider ${p.muted}`}>
                    Projects
                  </div>
                  <div className="mt-2 px-2 font-mono text-[11px] font-semibold">
                    {activeMeta.workspaceName}
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {activeMeta.sessions.map((sess) => (
                      <li
                        key={sess.id}
                        className={`flex items-center justify-between rounded-md px-2 py-1.5 text-[11px] ${
                          sess.active
                            ? p.isDark
                              ? "bg-slate-800/90 font-semibold text-white"
                              : "bg-slate-200/80 font-semibold text-slate-900"
                            : p.muted
                        }`}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <MessageSquare className="h-3 w-3 shrink-0 opacity-70" />
                          <span className="truncate">{sess.title}</span>
                        </span>
                        <span className="shrink-0 text-[9.5px] opacity-70">{sess.time}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className={`flex items-center gap-1.5 border-t pt-3 text-[11px] ${p.divider} ${p.muted}`}>
                <Settings className="h-3.5 w-3.5" />
                <span>Settings</span>
              </div>
            </aside>
          )}

          {/* 中栏：联动 Agent 协同对话气泡与工具调用状态条 */}
          {!focusSidebar && (
            <div
              className={`flex flex-col border-b lg:col-span-4 lg:border-r lg:border-b-0 ${p.divider} ${p.paneBg}`}
            >
              <div className={`flex items-center justify-between border-b px-4 py-2.5 text-[11px] ${p.divider}`}>
                <span className="truncate font-semibold">
                  {activeMeta.workspaceName} / {activeMeta.sessions[0].title}
                </span>
                <span className={`font-mono text-[9.5px] ${p.muted}`}>Live Sync</span>
              </div>

              <div className="lab-scroll max-h-[340px] flex-1 space-y-3 overflow-y-auto p-4 lg:max-h-[580px]">
                {activeMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={
                      msg.role === "user"
                        ? `ml-6 rounded-xl border px-3 py-2 text-xs ${
                            p.isDark
                              ? "border-slate-700 bg-slate-800/90 text-slate-100"
                              : "border-slate-200 bg-slate-100 text-slate-900"
                          }`
                        : "space-y-1.5 text-xs"
                    }
                  >
                    {msg.toolBadge && (
                      <div
                        className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                          p.isDark
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-emerald-500/35 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        <span className="truncate">{msg.toolBadge}</span>
                      </div>
                    )}
                    <p className={`leading-relaxed ${msg.role === "agent" ? p.subtle : ""}`}>
                      {t(msg.text)}
                    </p>
                    {msg.bullets && msg.bullets.length > 0 && (
                      <ul className={`list-disc space-y-1 pl-4 text-[11px] leading-relaxed ${p.muted}`}>
                        {msg.bullets.map((b, i) => (
                          <li key={i}>{t(b)}</li>
                        ))}
                      </ul>
                    )}
                    <div className={`text-[9.5px] ${p.muted}`}>{msg.time}</div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <div className={`border-t px-4 py-2.5 ${p.divider}`}>
                <div className={`rounded-lg border px-3 py-2 text-[11px] ${p.cardBg} ${p.muted}`}>
                  {locale === "zh"
                    ? "在右侧插件面板操作，此处会实时联动回显 Agent 协同消息…"
                    : "Interact with the right Auxiliary Pane to trigger live agent replies..."}
                </div>
              </div>
            </div>
          )}

          {/* 右栏：Auxiliary Pane 宿主 + 6 套互动沙盒 */}
          <div className={`flex flex-col ${focusSidebar ? "col-span-1" : "lg:col-span-6"}`}>
            <div
              className={`flex items-center justify-between border-b px-3 py-2 text-[11px] ${p.divider} ${
                p.isDark ? "bg-[#0f172a]" : "bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex h-4 w-4 items-center justify-center rounded text-[8px] font-bold text-white"
                  style={{ backgroundColor: activeMeta.accentColor }}
                >
                  {activeMeta.paneBadge}
                </span>
                <span className="font-semibold">{t(activeMeta.paneTitle)}</span>
                <span className={`font-mono text-[9.5px] ${p.muted}`}>Auxiliary Pane</span>
              </div>
              <span className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${p.cardBg} ${p.muted}`}>
                {locale === "zh" ? "可交互沙盒" : "Interactive"}
              </span>
            </div>

            <div className="lab-scroll flex-1 overflow-y-auto p-3 sm:p-4">
              {activeSlug === "agy-mission-control" && (
                <MissionControlDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
              {activeSlug === "agy-paper-arena" && (
                <PaperArenaDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
              {activeSlug === "agy-colab-studio" && (
                <ColabStudioDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
              {activeSlug === "agy-flow-studio" && (
                <FlowStudioDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
              {activeSlug === "agy-quota-monitor" && (
                <QuotaMonitorDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
              {activeSlug === "agy-better-sidebar" && (
                <BetterSidebarDemo simTheme={simTheme} onAgentEvent={handleAgentEvent} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 底部仓库、详情页与安装命令卡片 */}
      <section className="mt-6 rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold text-white"
                style={{ backgroundColor: activeMeta.accentColor }}
              >
                {activeMeta.paneBadge}
              </span>
              <h2 className="text-base font-semibold text-[var(--foreground)]">
                {activeMeta.shortName}
              </h2>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <code className="rounded-lg border border-[var(--card-border)] bg-[var(--background)] px-3 py-1.5 font-mono text-xs text-[var(--foreground)]">
                {activeMeta.installCmd}
              </code>
              <button
                type="button"
                onClick={handleCopyInstall}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--card-border)] bg-[var(--card-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{t(UI_COPY.pluginsLab.copyInstall)}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href={activeMeta.detailUrl}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <span>{t(UI_COPY.pluginsLab.viewDetails)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={activeMeta.bilibiliUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <BilibiliIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_COPY.detail.bilibiliVideo)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={activeMeta.agensiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <AgensiIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_COPY.pluginsLab.viewAgensi)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <a
              href={activeMeta.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)] px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <GitHubIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_COPY.pluginsLab.viewRepo)}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
