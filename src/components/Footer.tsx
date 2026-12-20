"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FRIENDS, SITE_PROFILE, UI_COPY } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { CopyContactButton } from "./CopyEmailButton";
import { AgensiIcon, BilibiliIcon, GitHubIcon, XIcon } from "./SocialIcons";

export function Footer() {
  const { t } = useLocale();

  return (
    <>
      <div className="mx-auto max-w-5xl px-4 py-12 text-center">
        <p className="text-sm italic text-[var(--muted)] sm:text-base">
          {t(SITE_PROFILE.quote)}
        </p>
      </div>

      <footer className="border-t border-[var(--card-border)] bg-[var(--card)]/90 backdrop-blur-sm">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <p className="text-sm font-semibold text-[var(--foreground)]">
                {SITE_PROFILE.brand}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
                {t(UI_COPY.footer.blurb)}
              </p>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--foreground)]">
                {t(UI_COPY.footer.navigate)}
              </p>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted)]">
                <li>
                  <Link href="/" className="transition-colors hover:text-[var(--accent)]">
                    {t(UI_COPY.nav.home)}
                  </Link>
                </li>
                <li>
                  <Link href="/#projects" className="transition-colors hover:text-[var(--accent)]">
                    {t(UI_COPY.nav.projects)}
                  </Link>
                </li>
                <li>
                  <Link href="/plugins/" className="transition-colors hover:text-[var(--accent)]">
                    {t(UI_COPY.nav.plugins)}
                  </Link>
                </li>
                <li>
                  <Link href="/about/" className="transition-colors hover:text-[var(--accent)]">
                    {t(UI_COPY.nav.about)}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--foreground)]">
                {t(UI_COPY.footer.categories)}
              </p>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted)]">
                <li>
                  <Link
                    href="/#section-software"
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {t(UI_COPY.projectsSection.filters.software)}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#section-plugin"
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {t(UI_COPY.projectsSection.filters.plugin)}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#section-research"
                    className="transition-colors hover:text-[var(--accent)]"
                  >
                    {t(UI_COPY.projectsSection.filters.research)}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--foreground)]">
                {t(UI_COPY.footer.friends)}
              </p>
              <ul className="mt-3 space-y-2 text-xs text-[var(--muted)]">
                {FRIENDS.map((friend) => (
                  <li key={friend.url}>
                    <a
                      href={friend.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-[var(--accent)]"
                    >
                      <span>{t(friend.name)}</span>
                      <ArrowUpRight className="h-3 w-3 opacity-75" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3">
              <p className="text-xs font-semibold tracking-wider uppercase text-[var(--foreground)]">
                {t(UI_COPY.footer.contact)}
              </p>
              <ul className="mt-3 space-y-2.5 text-xs text-[var(--muted)]">
                <li>
                  <a
                    href={SITE_PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
                  >
                    <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>GitHub (@{SITE_PROFILE.handle})</span>
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_PROFILE.xUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
                  >
                    <XIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>X (@{SITE_PROFILE.xHandle})</span>
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_PROFILE.bilibiliUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
                  >
                    <BilibiliIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Bilibili (@{SITE_PROFILE.bilibiliHandle})</span>
                  </a>
                </li>
                <li>
                  <a
                    href={SITE_PROFILE.agensiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-[var(--accent)]"
                  >
                    <AgensiIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>Agensi (@{SITE_PROFILE.agensiHandle})</span>
                  </a>
                </li>
                <li>
                  <CopyContactButton kind="wechat" variant="link" />
                </li>
                <li>
                  <CopyContactButton kind="email" variant="link" />
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-[var(--card-border)] pt-6 text-center text-xs text-[var(--muted)]">
            {t(UI_COPY.footer.rights)}
          </div>
        </div>
      </footer>
    </>
  );
}
