"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { SITE_PROFILE, UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { useTheme } from "@/context/ThemeContext";

export function GitHubSection() {
  const { t } = useLocale();
  const { theme } = useTheme();
  const [imgError, setImgError] = useState(false);

  const chartColor = theme === "dark" ? "60a5fa" : "2563eb";
  const chartUrl = `https://ghchart.rshah.org/${chartColor}/${SITE_PROFILE.handle}`;

  return (
    <section id="github" className="mx-auto max-w-[880px] scroll-mt-24 px-4 py-12">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--foreground)] sm:text-3xl">
          {t(UI_COPY.github.title)}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t(UI_COPY.github.subtitle)}</p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 p-5 backdrop-blur-sm sm:p-6">
        {!imgError ? (
          <div className="mx-auto flex max-w-3xl items-center justify-center overflow-x-auto">
            <img
              src={chartUrl}
              alt={`${SITE_PROFILE.handle} GitHub contribution graph`}
              onError={() => setImgError(true)}
              className="h-auto w-full min-w-[600px] rounded-md"
              loading="lazy"
            />
          </div>
        ) : (
          <p className="py-6 text-center text-xs text-[var(--muted)]">
            {t(UI_COPY.github.fallbackNote)}
          </p>
        )}
      </div>

      <div className="mt-5 flex justify-center">
        <a
          href={SITE_PROFILE.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-[var(--card-border)] bg-[var(--card)]/90 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
        >
          <span>{t(UI_COPY.github.viewProfile)}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
