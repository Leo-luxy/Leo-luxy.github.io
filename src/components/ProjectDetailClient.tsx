"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2, Download, Expand, Play } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/data/projects";
import { UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { ImageLightbox } from "./ImageLightbox";
import { AgensiIcon, BilibiliIcon, GitHubIcon } from "./SocialIcons";

interface ProjectDetailClientProps {
  project: ProjectItem;
}

export function ProjectDetailClient({ project }: ProjectDetailClientProps) {
  const { t } = useLocale();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const prevProject = PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];
  const hasSeparateSite = project.primaryUrl !== project.githubUrl;

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
      <Link
        href="/#projects"
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--card-border)] bg-[var(--card)]/90 px-3 py-1.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--accent)]/40 hover:text-[var(--accent)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{t(UI_COPY.detail.backToProjects)}</span>
      </Link>

      <header className="mt-7">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent-light)] px-3 py-0.5 text-[11px] font-medium tracking-wider uppercase text-[var(--accent)]">
            {t(project.eyebrow)}
          </span>
          {project.version && (
            <span className="rounded-full border border-[var(--card-border)] bg-[var(--card)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--foreground)]">
              {project.version}
            </span>
          )}
          <span className="font-mono text-xs text-[var(--muted)]">{project.period}</span>
        </div>

        <div className="mt-4 flex items-center gap-3.5">
          {project.iconImage && (
            <img
              src={project.iconImage}
              alt={`${project.title} icon`}
              className="h-12 w-12 rounded-xl border border-[var(--card-border)] bg-[var(--card)] object-contain p-1.5"
            />
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)] sm:text-base">
              {t(project.subtitle)}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {hasSeparateSite && (
            <a
              href={project.primaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              {project.primaryIsDownload ? (
                <>
                  <Download className="h-4 w-4" />
                  <span>{t(project.primaryCtaLabel)}</span>
                </>
              ) : (
                <>
                  <span>{t(project.primaryCtaLabel)}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </>
              )}
            </a>
          )}
          {project.extraLinks
            ?.filter((link) => link.kind === "download")
            .map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-light)] px-4 py-2 text-xs font-semibold text-[var(--accent)] transition-opacity hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                <span>{t(link.label)}</span>
              </a>
            ))}
          {project.bilibiliUrl && (
            <a
              href={project.bilibiliUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <BilibiliIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_COPY.detail.bilibiliVideo)}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          {project.agensiUrl && (
            <a
              href={project.agensiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <AgensiIcon className="h-4 w-4 text-[var(--accent)]" />
              <span>{t(UI_COPY.detail.agensiSkill)}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          )}
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <GitHubIcon className="h-4 w-4 text-[var(--accent)]" />
            <span>GitHub Repository</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
          {project.extraLinks
            ?.filter((link) => link.kind !== "download")
            .map((link) =>
              link.url.startsWith("/") ? (
                <Link
                  key={link.url}
                  href={link.url}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:opacity-90 hover:shadow-md"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>{t(link.label)}</span>
                </Link>
              ) : (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
                >
                  <GitHubIcon className="h-4 w-4 text-[var(--accent)]" />
                  <span>{t(link.label)}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              )
            )}
        </div>
      </header>

      {/* 主封面 */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)] shadow-lg">
        <img
          src={project.coverImage}
          alt={project.title}
          className="aspect-video w-full object-cover"
        />
      </div>

      {/* 关键指标栏 */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {project.metrics.map((m) => {
          const valText = typeof m.value === "string" ? m.value : t(m.value);
          return (
            <div
              key={m.label.en}
              className="rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 p-4 backdrop-blur-sm"
            >
              <div className="text-[11px] text-[var(--muted)]">{t(m.label)}</div>
              <div className="mt-1 font-mono text-[13px] font-bold leading-snug text-[var(--foreground)] sm:text-[13.5px]">
                {valText}
              </div>
            </div>
          );
        })}
      </div>

      {/* 概述与技术栈 */}
      <section className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
            {t(UI_COPY.detail.overview)}
          </h2>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{t(project.overview)}</p>
        </div>

        <div className="rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 md:col-span-4">
          <h2 className="text-xs font-semibold tracking-wider uppercase text-[var(--foreground)]">
            {t(UI_COPY.detail.techStack)}
          </h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-[var(--card-border)] bg-[var(--background)]/70 px-2.5 py-1 font-mono text-[11px] text-[var(--foreground)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 核心能力卡片 */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.detail.highlights)}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {project.highlights.map((item) => (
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

      {/* 工程架构要点 */}
      <section className="mt-10 rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/90 p-6 backdrop-blur-sm">
        <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
          {t(UI_COPY.detail.architecture)}
        </h2>
        <ul className="mt-4 space-y-3">
          {project.architecture.map((point) => (
            <li key={point.en} className="flex items-start gap-2.5 text-sm text-[var(--muted)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <span className="leading-relaxed">{t(point)}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 多图画廊 */}
      <section className="mt-12">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
            {t(UI_COPY.detail.gallery)}
          </h2>
          <p className="text-xs text-[var(--muted)]">{t(UI_COPY.detail.galleryHint)}</p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {project.gallery.map((shot, idx) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/95 text-left transition-all hover:border-[var(--accent)]/45"
            >
              <div className="relative aspect-[16/10] overflow-hidden border-b border-[var(--card-border)] bg-[var(--card-elevated)]">
                <img
                  src={shot.src}
                  alt={t(shot.title)}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-slate-950/70 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-[var(--foreground)]">{t(shot.title)}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                  {t(shot.caption)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 上/下一个项目跳转 */}
      <nav className="mt-12 grid grid-cols-1 gap-4 border-t border-[var(--card-border)] pt-8 sm:grid-cols-2">
        <Link
          href={`/projects/${prevProject.slug}/`}
          className="group flex items-center justify-between rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 p-4 transition-colors hover:border-[var(--accent)]/50"
        >
          <div>
            <span className="text-[11px] text-[var(--muted)]">{t(UI_COPY.detail.previous)}</span>
            <p className="mt-0.5 text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)]">
              {prevProject.title}
            </p>
          </div>
          <ArrowLeft className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--accent)]" />
        </Link>

        <Link
          href={`/projects/${nextProject.slug}/`}
          className="group flex items-center justify-between rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 p-4 transition-colors hover:border-[var(--accent)]/50"
        >
          <div>
            <span className="text-[11px] text-[var(--muted)]">{t(UI_COPY.detail.next)}</span>
            <p className="mt-0.5 text-sm font-semibold text-[var(--foreground)] group-hover:text-[var(--accent)]">
              {nextProject.title}
            </p>
          </div>
          <ArrowRight className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--accent)]" />
        </Link>
      </nav>

      <ImageLightbox
        items={project.gallery}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChange={setLightboxIndex}
      />
    </article>
  );
}
