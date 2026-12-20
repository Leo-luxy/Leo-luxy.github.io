"use client";

import React from "react";
import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import {
  AWARDS_LIST,
  EDUCATION_LIST,
  SITE_PROFILE,
  SKILL_MATRIX,
  TOOL_GROUPS,
  UI_COPY,
} from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { CopyContactButton } from "@/components/CopyEmailButton";
import { AgensiIcon, BilibiliIcon, GitHubIcon, XIcon } from "@/components/SocialIcons";

function LevelBars({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Level ${level} of 5`}>
      {[1, 2, 3, 4, 5].map((step) => (
        <span
          key={step}
          className={`h-1.5 w-5 rounded-full transition-colors ${
            step <= level ? "bg-[var(--accent)]" : "bg-[var(--card-border)]"
          }`}
        />
      ))}
      <span className="ml-1.5 font-mono text-[11px] text-[var(--muted)]">L{level}</span>
    </div>
  );
}

export default function AboutPage() {
  const { t } = useLocale();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:py-16">
      {/* 头部名片 */}
      <section className="flex flex-col items-start gap-6 rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:p-8">
        <img
          src={SITE_PROFILE.avatar}
          alt={SITE_PROFILE.brand}
          className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--accent)]/40"
        />
        <div className="flex-1">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--accent)]">
            {UI_COPY.about.eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
            {t(UI_COPY.about.title)}
          </h1>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{t(UI_COPY.about.intro)}</p>
        </div>
      </section>

      {/* 教育背景 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.educationTitle)}
        </h2>
        <div className="mt-4 space-y-3">
          {EDUCATION_LIST.map((edu) => (
            <div
              key={edu.school.en}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent)]/25 bg-[var(--accent-light)] text-[var(--accent)]">
                  <GraduationCap className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-semibold text-[var(--foreground)]">
                    {t(edu.school)}
                  </h3>
                  <p className="mt-0.5 text-xs text-[var(--muted)] sm:text-sm">
                    {t(edu.college)}
                  </p>
                </div>
              </div>

              <span className="self-start rounded-full border border-[var(--accent)]/30 bg-[var(--accent-light)] px-3 py-1 font-mono text-xs font-medium text-[var(--accent)] sm:self-center">
                {t(edu.period)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 获奖与荣誉 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.awardsTitle)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {AWARDS_LIST.map((award) => (
            <div
              key={award.title.en}
              className="flex flex-col justify-between rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm transition-colors hover:border-[var(--accent)]/40"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/25 bg-[var(--accent-light)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                    <Award className="h-3 w-3" />
                    <span>{t(award.badge)}</span>
                  </span>
                  <span className="font-mono text-xs text-[var(--muted)]">{award.year}</span>
                </div>
                <h3 className="mt-3 text-sm font-semibold leading-snug text-[var(--foreground)]">
                  {t(award.title)}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">{t(award.org)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 当前关注方向 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.focusTitle)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {UI_COPY.about.focusItems.map((item) => (
            <div
              key={item.title.en}
              className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm"
            >
              <h3 className="text-sm font-semibold text-[var(--foreground)]">{t(item.title)}</h3>
              <p className="mt-2 text-xs leading-6 text-[var(--muted)]">{t(item.desc)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 技能矩阵 (L1 - L5 分段条) */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.skillsTitle)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {SKILL_MATRIX.map((group) => (
            <div
              key={group.group.en}
              className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm"
            >
              <h3 className="border-b border-[var(--card-border)] pb-3 text-xs font-semibold tracking-wider uppercase text-[var(--accent)]">
                {t(group.group)}
              </h3>
              <div className="mt-4 space-y-4">
                {group.items.map((skill) => (
                  <div key={skill.name}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--foreground)]">
                        {skill.name}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <LevelBars level={skill.level} />
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
                      {t(skill.note)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 工具与平台 */}
      <section className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.toolsTitle)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TOOL_GROUPS.map((group) => (
            <div
              key={group.category.en}
              className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm"
            >
              <h3 className="text-xs font-semibold tracking-wider uppercase text-[var(--muted)]">
                {t(group.category)}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-md border border-[var(--card-border)] bg-[var(--background)]/75 px-2.5 py-1 font-mono text-[11px] text-[var(--foreground)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 联系方式 */}
      <section className="mt-10 rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-6 backdrop-blur-sm">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.about.contactTitle)}
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted)]">{t(UI_COPY.about.contactDesc)}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={SITE_PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/75 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <GitHubIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>GitHub (@{SITE_PROFILE.handle})</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_PROFILE.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/75 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <XIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>X (@{SITE_PROFILE.xHandle})</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_PROFILE.bilibiliUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/75 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <BilibiliIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Bilibili (@{SITE_PROFILE.bilibiliHandle})</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={SITE_PROFILE.agensiUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/75 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <AgensiIcon className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Agensi (@{SITE_PROFILE.agensiHandle})</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <CopyContactButton kind="wechat" variant="pill" />
          <CopyContactButton kind="email" variant="pill" />
        </div>
      </section>
    </div>
  );
}
