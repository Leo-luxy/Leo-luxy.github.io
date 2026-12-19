"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { PROJECTS, type ProjectCategory } from "@/data/projects";
import { SITE_PROFILE, UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { ProjectCard } from "./ProjectCard";

type FilterValue = "all" | ProjectCategory;

const CATEGORY_ORDER: ProjectCategory[] = ["software", "plugin", "research"];

export function ProjectsSection() {
  const { t } = useLocale();
  const [filter, setFilter] = useState<FilterValue>("all");

  const filterOptions: { value: FilterValue; label: string }[] = [
    { value: "all", label: t(UI_COPY.projectsSection.filters.all) },
    { value: "software", label: t(UI_COPY.projectsSection.filters.software) },
    { value: "plugin", label: t(UI_COPY.projectsSection.filters.plugin) },
    { value: "research", label: t(UI_COPY.projectsSection.filters.research) },
  ];

  const activeCategories =
    filter === "all" ? CATEGORY_ORDER : CATEGORY_ORDER.filter((cat) => cat === filter);

  return (
    <section id="projects" className="mx-auto max-w-[880px] scroll-mt-24 px-4 py-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
            {t(UI_COPY.projectsSection.title)}
          </h2>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            {t(UI_COPY.projectsSection.subtitle)}
          </p>
        </div>

        <a
          href={`${SITE_PROFILE.githubUrl}?tab=repositories`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--accent)]"
        >
          <span>{t(UI_COPY.projectsSection.allRepos)}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* 板块筛选胶囊 */}
      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Project categories">
        {filterOptions.map((option) => {
          const isSelected = filter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setFilter(option.value)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                isSelected
                  ? "border-[var(--accent)]/40 bg-[var(--accent-light)] text-[var(--accent)]"
                  : "border-[var(--card-border)] bg-[var(--card)]/70 text-[var(--muted)] hover:border-[var(--muted)]/50 hover:text-[var(--foreground)]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* 三大板块分组展示 */}
      <div className="mt-8 space-y-12">
        {activeCategories.map((cat) => {
          const sectionMeta = UI_COPY.projectsSection.sections[cat];
          const items = PROJECTS.filter((p) => p.category === cat);
          if (items.length === 0) return null;

          return (
            <div key={cat} id={`section-${cat}`} className="scroll-mt-24">
              <div className="mb-4 flex flex-col gap-2 border-b border-[var(--card-border)] pb-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                      {sectionMeta.index}
                    </span>
                    <h3 className="text-lg font-semibold tracking-tight text-[var(--foreground)]">
                      {t(sectionMeta.title)}
                    </h3>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">{t(sectionMeta.desc)}</p>
                </div>
                {cat === "plugin" && (
                  <Link
                    href="/plugins/"
                    className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[var(--accent)]/40 bg-[var(--accent-light)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent)] shadow-sm transition-all hover:bg-[var(--accent)] hover:text-white sm:self-center"
                  >
                    <Play className="h-3 w-3 fill-current" />
                    <span>{t(UI_COPY.projectsSection.sections.plugin.tryLab)}</span>
                  </Link>
                )}
              </div>

              {items.length === 1 ? (
                <ProjectCard project={items[0]} featuredWide />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {items.map((project) => (
                    <ProjectCard key={project.slug} project={project} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
