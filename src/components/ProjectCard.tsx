"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { AgensiIcon, BilibiliIcon, GitHubIcon } from "./SocialIcons";

interface ProjectCardProps {
  project: ProjectItem;
  featuredWide?: boolean;
}

export function ProjectCard({ project, featuredWide = false }: ProjectCardProps) {
  const { t } = useLocale();
  const detailHref = `/projects/${project.slug}/`;
  const hasSeparateSite = project.primaryUrl !== project.githubUrl;
  const cardPrimaryHref = project.cardPrimaryUrl ?? project.primaryUrl;
  const cardPrimaryText = project.cardPrimaryLabel
    ? t(project.cardPrimaryLabel)
    : t(UI_COPY.projectsSection.card.visitSite);

  return (
    <article
      className={`group/project project-card-shadow flex flex-col overflow-hidden rounded-2xl border border-[var(--card-border)] bg-[var(--card)]/95 backdrop-blur-sm hover:border-[var(--muted)]/45 ${
        featuredWide ? "md:grid md:grid-cols-12" : ""
      }`}
    >
      <Link
        href={detailHref}
        className={`relative block aspect-video overflow-hidden border-b border-[var(--card-border)] bg-[var(--card-elevated)] ${
          featuredWide ? "md:col-span-7 md:aspect-auto md:min-h-[280px] md:border-r md:border-b-0" : ""
        }`}
      >
        <img
          src={project.coverImage}
          alt={project.title}
          className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover/project:scale-[1.025]"
          loading="lazy"
        />
        {project.version && (
          <span className="absolute top-3 left-3 rounded-full border border-[var(--card-border)] bg-[var(--background)]/95 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)] shadow-sm">
            {project.version}
          </span>
        )}
      </Link>

      <div
        className={`flex flex-1 flex-col justify-between p-5 sm:p-6 ${
          featuredWide ? "md:col-span-5" : ""
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-[var(--muted)]">
              {t(project.eyebrow)}
            </span>
            <span className="font-mono text-[11px] text-[var(--muted)]">{project.period}</span>
          </div>

          <Link href={detailHref} className="mt-2 block">
            <h3 className="text-lg font-semibold tracking-tight text-[var(--foreground)] transition-colors group-hover/project:text-[var(--accent)] sm:text-xl">
              {project.title}
            </h3>
          </Link>

          {project.coAuthor && (
            <a
              href={project.coAuthor.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)]/90 transition-colors hover:text-[var(--accent)]"
            >
              <span>{t(project.coAuthor.label)}</span>
              <ArrowUpRight className="h-3 w-3" />
            </a>
          )}

          <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
            {t(project.summary)}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--muted)]">
            {project.techStack.slice(0, 5).map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-[var(--card-border)] pt-3.5 text-xs font-medium">
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1.5 text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
          >
            <span>{t(UI_COPY.projectsSection.card.details)}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/project:translate-x-0.5" />
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-[var(--muted)]">
            {hasSeparateSite && (
              <a
                href={cardPrimaryHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
              >
                {project.primaryIsDownload ? (
                  <>
                    <Download className="h-3.5 w-3.5" />
                    <span>{cardPrimaryText}</span>
                  </>
                ) : (
                  <>
                    <span>{cardPrimaryText}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </>
                )}
              </a>
            )}
            {project.bilibiliUrl && (
              <a
                href={project.bilibiliUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                <BilibiliIcon className="h-3.5 w-3.5" />
                <span>{t(UI_COPY.projectsSection.card.bilibili)}</span>
              </a>
            )}
            {project.agensiUrl && (
              <a
                href={project.agensiUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
              >
                <AgensiIcon className="h-3.5 w-3.5" />
                <span>{t(UI_COPY.projectsSection.card.agensi)}</span>
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              <span>{t(UI_COPY.projectsSection.card.source)}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
