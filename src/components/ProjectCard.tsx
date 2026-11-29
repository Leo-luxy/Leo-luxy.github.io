"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";

function GitHubMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

interface ProjectCardProps {
  project: ProjectItem;
  featuredWide?: boolean;
}

export function ProjectCard({ project, featuredWide = false }: ProjectCardProps) {
  const { t } = useLocale();
  const detailHref = `/projects/${project.slug}/`;
  const hasSeparateSite = project.primaryUrl !== project.githubUrl;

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
          <span className="absolute top-3 left-3 rounded-full border border-[var(--card-border)] bg-[var(--background)]/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)] backdrop-blur-md">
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

          <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
            {t(project.summary)}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[11px] text-[var(--muted)]">
            {project.techStack.slice(0, 5).map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[var(--card-border)] pt-3.5 text-xs font-medium">
          <Link
            href={detailHref}
            className="inline-flex items-center gap-1.5 text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
          >
            <span>{t(UI_COPY.projectsSection.card.details)}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/project:translate-x-0.5" />
          </Link>

          <div className="flex items-center gap-3.5 text-[var(--muted)]">
            {hasSeparateSite && (
              <a
                href={project.primaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
              >
                <span>{t(UI_COPY.projectsSection.card.visitSite)}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--accent)]"
            >
              <GitHubMiniIcon />
              <span>{t(UI_COPY.projectsSection.card.source)}</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
