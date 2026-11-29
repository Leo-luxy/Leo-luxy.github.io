# Leo Luxy — Personal Portfolio & Project Showcase

Static portfolio website and curated project asset repository for **Leo Luxy** (`@Leo-luxy`), built with **Next.js (App Router static export)**, **TypeScript**, and **Tailwind CSS v4**.

Live URL (once GitHub Pages deployment completes): `https://leo-luxy.github.io`

## Featured Collections

Projects are organized into three clear domains with interactive category filtering, EN / 中文 bilingual toggle, dark/light theme support, and dedicated project detail pages with full-resolution lightbox galleries:

1. **Open Source Software**
   - **Floe** (`Leo-luxy/Floe`) — Cross-platform A-share screener & multi-dimensional AI quantitative workbench.
2. **Plugin Tools**
   - **Quota Monitor** (`Leo-luxy/agy-quota-monitor`) — Real-time conversation telemetry, model quota rings, activity heatmap & Colab GPU card for Antigravity 2.0.
   - **Better Sidebar** (`Leo-luxy/agy-better-sidebar`) — Persistent workspace tree, Git status & multi-format live preview/editor sidecar for Antigravity 2.0.
3. **Academic Research**
   - **Poster Palette** (`Leo-luxy/poster-palette`) — Empirical analysis of 19,700 TMDB films and 19,694 original-language posters (1950–2025).

## Repository Structure

```text
├── .github/workflows/deploy.yml   # GitHub Actions static export -> GitHub Pages
├── public/
│   ├── .nojekyll
│   └── images/
│       ├── avatar.png
│       └── projects/              # Curated screenshots, figures, and 16:9 covers
└── src/
    ├── app/                       # Home, /about, /projects/[slug]
    ├── components/                # Particle canvas, Navbar, Hero, Cards, Lightbox
    ├── context/                   # Theme (dark/light) & Locale (EN/中文) providers
    └── data/                      # Structured site copy (site.ts) & projects (projects.ts)
```

## Adding a New Project or Research Entry

1. Place the project's screenshots/figures and a 16:9 `cover.webp` inside `public/images/projects/<slug>/`.
2. Append a new entry to `PROJECTS` in `src/data/projects.ts` with `category` set to `"software"`, `"plugin"`, or `"research"`.
3. Push to `main` — GitHub Actions automatically rebuilds and updates `https://leo-luxy.github.io`.

## Local Development

```bash
npm install
npm run dev      # Local dev server at http://localhost:3000
npm run build    # Generates static site in ./out
```
