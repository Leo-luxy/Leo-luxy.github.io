"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, Code2, FolderGit2, Layers3, Mail, UserRound } from "lucide-react";
import { SITE_PROFILE, UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";

function GitHubIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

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
          {SITE_PROFILE.eyebrow}
        </p>

        <h1
          className="animate-fade-up mt-5 text-5xl font-bold tracking-tight text-[var(--foreground)] sm:text-7xl md:text-8xl"
          style={{ animationDelay: "70ms" }}
        >
          {SITE_PROFILE.headline}
        </h1>

        <p
          className="animate-fade-up mt-3 font-mono text-base text-[var(--muted)] sm:text-lg"
          style={{ animationDelay: "130ms" }}
        >
          @{SITE_PROFILE.handle}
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
          className="animate-fade-up mt-8 flex items-center justify-center gap-3"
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
            href={`mailto:${SITE_PROFILE.email}`}
            aria-label="Send Email"
            title={SITE_PROFILE.email}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <Mail className="h-5 w-5" />
          </a>

          <Link
            href="/#projects"
            aria-label={t(UI_COPY.hero.viewProjects)}
            title={t(UI_COPY.hero.viewProjects)}
            className="flex h-11 items-center gap-2 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-4 text-sm font-medium text-[var(--foreground)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <ArrowDown className="h-4 w-4 text-[var(--accent)]" />
            <span>{t(UI_COPY.hero.viewProjects)}</span>
          </Link>

          <Link
            href="/about/"
            aria-label={t(UI_COPY.hero.aboutMe)}
            title={t(UI_COPY.hero.aboutMe)}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <UserRound className="h-5 w-5" />
          </Link>
        </div>
      </div>

      <a
        href="#github"
        aria-label="Scroll to content"
        className="mt-10 flex flex-col items-center gap-2 text-[var(--muted)] transition-colors hover:text-[var(--accent)] sm:mt-14"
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
