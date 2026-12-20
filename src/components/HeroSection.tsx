"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, Code2, FolderGit2, Layers3, UserRound } from "lucide-react";
import { SITE_PROFILE, UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { CopyContactButton } from "./CopyEmailButton";
import { AgensiIcon, BilibiliIcon, GitHubIcon, XIcon } from "./SocialIcons";

export function HeroSection() {
  const { t } = useLocale();

  const statIcons = [
    <Layers3 key="domains" className="h-4 w-4 text-[var(--accent)]" />,
    <FolderGit2 key="works" className="h-4 w-4 text-[var(--accent)]" />,
    <Code2 key="github" className="h-4 w-4 text-[var(--accent)]" />,
  ];

  return (
    <section className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center px-4 py-12 text-center">
      <div className="mx-auto flex max-w-3xl flex-col items-center">
        <p className="animate-fade-up text-xs font-medium tracking-[0.25em] uppercase text-[var(--muted)] sm:text-sm">
          {t(SITE_PROFILE.eyebrow)}
        </p>

        <h1
          className="animate-fade-up mt-5 text-5xl font-bold tracking-tight text-[var(--foreground)] sm:text-7xl md:text-8xl"
          style={{ animationDelay: "70ms" }}
        >
          {SITE_PROFILE.headline}
        </h1>

        <p
          className="animate-fade-up mt-3 text-base font-medium tracking-wide text-[var(--accent)]/90 sm:text-lg"
          style={{ animationDelay: "130ms" }}
        >
          {t(SITE_PROFILE.persona)}
        </p>

        <p
          className="animate-fade-up mt-4 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base"
          style={{ animationDelay: "170ms" }}
        >
          {t(SITE_PROFILE.subline)}
        </p>

        <div
          className="animate-fade-up mt-7 flex flex-wrap items-center justify-center gap-2.5"
          style={{ animationDelay: "220ms" }}
        >
          {SITE_PROFILE.pills.map((pill) => (
            <span
              key={pill.en}
              className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent-light)] px-3.5 py-1 text-xs font-medium text-[var(--accent)] sm:text-sm"
            >
              {t(pill)}
            </span>
          ))}
        </div>

        <div
          className="animate-fade-up mt-9 grid w-full max-w-xl grid-cols-3 gap-3 sm:gap-4"
          style={{ animationDelay: "280ms" }}
        >
          {SITE_PROFILE.stats.map((item, idx) => (
            <div
              key={item.value}
              className="flex flex-col items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-3 py-4 backdrop-blur-sm transition-colors hover:border-[var(--accent)]/40"
            >
              <div className="mb-1.5 flex items-center gap-1.5">
                {statIcons[idx]}
                <span className="text-base font-bold tracking-tight text-[var(--foreground)] sm:text-lg">
                  {item.value}
                </span>
              </div>
              <span className="text-[11px] text-[var(--muted)] sm:text-xs">{t(item.label)}</span>
            </div>
          ))}
        </div>

        <div
          className="animate-fade-up mt-8 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "340ms" }}
        >
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            title="GitHub"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <GitHubIcon className="h-5 w-5" />
          </a>

          <a
            href={SITE_PROFILE.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="X Profile"
            title={`X (@${SITE_PROFILE.xHandle})`}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <XIcon className="h-4 w-4" />
          </a>

          <a
            href={SITE_PROFILE.bilibiliUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Bilibili Profile"
            title={`Bilibili (@${SITE_PROFILE.bilibiliHandle})`}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <BilibiliIcon className="h-5 w-5" />
          </a>

          <a
            href={SITE_PROFILE.agensiUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Agensi Profile"
            title={`Agensi (${SITE_PROFILE.agensiShort})`}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <AgensiIcon className="h-5 w-5" />
          </a>

          <CopyContactButton kind="wechat" variant="icon" />

          <CopyContactButton kind="email" variant="icon" />

          <Link
            href="/about/"
            aria-label={t(UI_COPY.hero.aboutMe)}
            title={t(UI_COPY.hero.aboutMe)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <UserRound className="h-5 w-5" />
          </Link>
        </div>

        <div
          className="animate-fade-up mt-4 flex justify-center"
          style={{ animationDelay: "380ms" }}
        >
          <Link
            href="/#projects"
            aria-label={t(UI_COPY.hero.viewProjects)}
            title={t(UI_COPY.hero.viewProjects)}
            className="flex h-11 items-center gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-5 text-sm font-medium text-[var(--foreground)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <ArrowDown className="h-4 w-4 text-[var(--accent)]" />
            <span>{t(UI_COPY.hero.viewProjects)}</span>
          </Link>
        </div>
      </div>

      <a
        href="#github"
        aria-label="Scroll to content"
        className="mt-8 flex flex-col items-center gap-2 text-[var(--muted)] transition-colors hover:text-[var(--accent)] sm:mt-11"
      >
        <span className="text-[10px] font-medium tracking-[0.25em] uppercase">
          {UI_COPY.hero.scroll}
        </span>
        <span className="flex h-8 w-5 justify-center rounded-full border-2 border-current/40 p-1">
          <span className="animate-scroll-dot h-1.5 w-1 rounded-full bg-current" />
        </span>
      </a>
    </section>
  );
}
