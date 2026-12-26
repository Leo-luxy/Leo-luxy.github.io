"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Languages, Menu, Moon, Sun, X } from "lucide-react";
import { SITE_PROFILE, UI_COPY } from "@/data/site";
import { useTheme } from "@/context/ThemeContext";
import { useLocale } from "@/context/LocaleContext";

export function Navbar() {
  const pathname = usePathname() || "/";
  const { theme, toggleTheme, mounted } = useTheme();
  const { locale, toggleLocale, t } = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [homeSection, setHomeSection] = useState<"home" | "projects">("home");
  const clickLockUntilRef = useRef(0);

  const syncHomeSection = useCallback(() => {
    if (pathname !== "/") {
      setHomeSection("home");
      return;
    }
    if (Date.now() < clickLockUntilRef.current) return;
    const projectsEl = document.getElementById("projects");
    if (projectsEl) {
      const top = projectsEl.getBoundingClientRect().top;
      setHomeSection(top <= 180 ? "projects" : "home");
      return;
    }
    setHomeSection(window.location.hash === "#projects" ? "projects" : "home");
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") {
      setHomeSection("home");
      return;
    }
    if (window.location.hash === "#projects") {
      setHomeSection("projects");
    } else {
      syncHomeSection();
    }

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncHomeSection();
      });
    };
    const onHashChange = () => {
      if (window.location.hash === "#projects") {
        setHomeSection("projects");
      } else {
        syncHomeSection();
      }
    };

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname, syncHomeSection]);

  const isHome = pathname === "/" && homeSection === "home";
  const isProjects =
    pathname.startsWith("/projects") || (pathname === "/" && homeSection === "projects");
  const isPlugins = pathname.startsWith("/plugins");
  const isAbout = pathname.startsWith("/about");

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    if (pathname === "/" && href === "/#projects") {
      e.preventDefault();
      clickLockUntilRef.current = Date.now() + 750;
      setHomeSection("projects");
      setMobileOpen(false);
      window.history.replaceState(null, "", "/#projects");
      document.getElementById("projects")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      return;
    }
    if (pathname === "/" && href === "/") {
      e.preventDefault();
      clickLockUntilRef.current = Date.now() + 750;
      setHomeSection("home");
      setMobileOpen(false);
      window.history.replaceState(null, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setMobileOpen(false);
  };

  const navItems = [
    { href: "/", label: t(UI_COPY.nav.home), active: isHome },
    { href: "/#projects", label: t(UI_COPY.nav.projects), active: isProjects },
    { href: "/plugins/", label: t(UI_COPY.nav.plugins), active: isPlugins },
    { href: "/about/", label: t(UI_COPY.nav.about), active: isAbout },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 border-b border-[var(--card-border)] bg-[var(--background)]/80 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/")}
          className="group flex items-center gap-2.5 text-base font-bold tracking-tight text-[var(--accent)] transition-opacity hover:opacity-90"
        >
          <img
            src={SITE_PROFILE.avatar}
            alt={SITE_PROFILE.brand}
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-[var(--accent)]/35 transition-transform duration-300 group-hover:scale-105"
          />
          <span>{SITE_PROFILE.brand}</span>
        </Link>

        <div className="flex items-center gap-1.5">
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  item.active
                    ? "bg-[var(--accent-light)] font-medium text-[var(--accent)]"
                    : "text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle language"
            title={locale === "en" ? "切换到中文" : "Switch to English"}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-transparent px-2.5 text-xs font-medium text-[var(--muted)] transition-colors hover:border-[var(--card-border)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
          >
            <Languages className="h-4 w-4 text-[var(--accent)]" />
            <span>{locale === "en" ? "中文" : "EN"}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-[var(--muted)] transition-colors hover:border-[var(--card-border)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
          >
            {mounted && theme === "light" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle mobile menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--card)] hover:text-[var(--foreground)] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-b border-[var(--card-border)] bg-[var(--background)]/95 px-4 py-3 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                  item.active
                    ? "bg-[var(--accent-light)] font-medium text-[var(--accent)]"
                    : "text-[var(--muted)] hover:bg-[var(--card)] hover:text-[var(--foreground)]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
