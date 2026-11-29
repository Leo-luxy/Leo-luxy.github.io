"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

interface PlanetDef {
  key: string;
  name: string;
  rRatio: number;
  size: number;
  spriteRadius: number;
  speed: number;
  trailRad: number;
  initialFactor: number;
  darkColor: string;
  lightColor: string;
  trailRgbDark: string;
  trailRgbLight: string;
  hasMoon?: boolean;
  hasRings?: boolean;
  tiltBias?: number;
}

interface StarTrail {
  rRatio: number;
  theta: number;
  arcLen: number;
  alpha: number;
  width: number;
  speed: number;
  tint: "cool" | "warm";
}

interface AsteroidGrain {
  rOffset: number;
  theta: number;
  speed: number;
  size: number;
  alpha: number;
}

const PLANETS: PlanetDef[] = [
  {
    key: "mercury",
    name: "Mercury",
    rRatio: 0.145,
    size: 6.8,
    spriteRadius: 6.8 / 0.92,
    speed: 0.044,
    trailRad: 0.62,
    initialFactor: -0.35,
    darkColor: "#cbd5e1",
    lightColor: "#64748b",
    trailRgbDark: "203, 213, 225",
    trailRgbLight: "100, 116, 139",
  },
  {
    key: "venus",
    name: "Venus",
    rRatio: 0.21,
    size: 9.6,
    spriteRadius: 9.6 / 0.92,
    speed: 0.034,
    trailRad: 0.56,
    initialFactor: 0.42,
    darkColor: "#fde68a",
    lightColor: "#d97706",
    trailRgbDark: "253, 230, 138",
    trailRgbLight: "217, 119, 6",
  },
  {
    key: "earth",
    name: "Earth",
    rRatio: 0.285,
    size: 10.6,
    spriteRadius: 10.6 / 0.92,
    speed: 0.026,
    trailRad: 0.54,
    initialFactor: -0.18,
    darkColor: "#38bdf8",
    lightColor: "#2563eb",
    trailRgbDark: "56, 189, 248",
    trailRgbLight: "37, 99, 235",
    hasMoon: true,
  },
  {
    key: "mars",
    name: "Mars",
    rRatio: 0.365,
    size: 8.2,
    spriteRadius: 8.2 / 0.92,
    speed: 0.021,
    trailRad: 0.5,
    initialFactor: 0.58,
    darkColor: "#fb7185",
    lightColor: "#dc2626",
    trailRgbDark: "251, 113, 133",
    trailRgbLight: "220, 38, 38",
  },
  {
    key: "jupiter",
    name: "Jupiter",
    rRatio: 0.545,
    size: 17.5,
    spriteRadius: 17.5 / 0.92,
    speed: 0.0135,
    trailRad: 0.46,
    initialFactor: -0.45,
    darkColor: "#fdba74",
    lightColor: "#b45309",
    trailRgbDark: "253, 186, 116",
    trailRgbLight: "180, 83, 9",
  },
  {
    key: "saturn",
    name: "Saturn",
    rRatio: 0.675,
    size: 14.0,
    // saturn.webp 中球体半径占画布 0.44，光环延伸至 0.94
    spriteRadius: 28.0,
    speed: 0.0105,
    trailRad: 0.42,
    initialFactor: 0.24,
    darkColor: "#fcd34d",
    lightColor: "#ca8a04",
    trailRgbDark: "252, 211, 77",
    trailRgbLight: "202, 138, 4",
    hasRings: true,
  },
  {
    key: "uranus",
    name: "Uranus",
    rRatio: 0.795,
    size: 11.4,
    spriteRadius: 11.4 / 0.92,
    speed: 0.0082,
    trailRad: 0.38,
    initialFactor: -0.62,
    darkColor: "#67e8f9",
    lightColor: "#0891b2",
    trailRgbDark: "103, 232, 249",
    trailRgbLight: "8, 145, 178",
  },
  {
    key: "neptune",
    name: "Neptune",
    rRatio: 0.91,
    size: 11.0,
    spriteRadius: 11.0 / 0.92,
    speed: 0.0066,
    trailRad: 0.35,
    initialFactor: 0.14,
    darkColor: "#818cf8",
    lightColor: "#4f46e5",
    trailRgbDark: "129, 140, 248",
    trailRgbLight: "79, 70, 229",
  },
];

const SPRITE_KEYS = [
  "sun",
  "mercury",
  "venus",
  "earth",
  "moon",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function getVisibleHalfAngle(sunX: number, halfH: number, r: number): number {
  const leftAngle = Math.acos(clamp(-sunX / r, -1, 1));
  const verticalAngle = r > halfH ? Math.asin(clamp(halfH / r, 0, 1)) : Math.PI * 0.5;
  return Math.min(leftAngle, verticalAngle);
}

export function SolarSystemBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprites: Partial<Record<string, HTMLImageElement>> = {};
    for (const key of SPRITE_KEYS) {
      const img = new window.Image();
      img.src = `/images/planets/${key}.webp`;
      sprites[key] = img;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const sunX = -18;
    const initMaxR = Math.hypot(width * 0.95, height * 0.52);

    const planetAngles = PLANETS.map((p) => {
      const r = p.rRatio * initMaxR;
      const vis = getVisibleHalfAngle(sunX, height * 0.5, r);
      return p.initialFactor * Math.max(0.28, vis * 0.85);
    });

    const starTrails: StarTrail[] = Array.from({ length: 48 }, (_, i) => ({
      rRatio: 0.12 + ((i * 0.019) % 0.96),
      theta: ((i * 0.618) % 1) * Math.PI - Math.PI * 0.5,
      arcLen: 0.14 + (i % 5) * 0.055,
      alpha: 0.06 + (i % 4) * 0.035,
      width: 0.65 + (i % 3) * 0.25,
      speed: 0.004 + (i % 5) * 0.0014,
      tint: i % 5 === 0 ? "warm" : "cool",
    }));

    const asteroids: AsteroidGrain[] = Array.from({ length: 110 }, (_, i) => ({
      rOffset: -0.028 + ((i * 0.0097) % 0.056),
      theta: (((i * 0.381966) % 1) - 0.5) * Math.PI * 0.92,
      speed: 0.0165 + (i % 4) * 0.0012,
      size: 0.8 + (i % 3) * 0.45,
      alpha: 0.18 + (i % 4) * 0.08,
    }));

    let moonPhase = 0.6;
    let sunSpin = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const drawTrailArc = (
      cx: number,
      cy: number,
      r: number,
      headTheta: number,
      trailRad: number,
      rgb: string,
      maxAlpha: number,
      lineWidth: number
    ) => {
      const segments = 16;
      for (let s = 0; s < segments; s += 1) {
        const t0 = s / segments;
        const t1 = (s + 1) / segments;
        const a0 = headTheta + t0 * trailRad;
        const a1 = headTheta + t1 * trailRad;
        const alpha = maxAlpha * Math.pow(1 - t0, 1.85);
        if (alpha <= 0.004) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a0, a1);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.7, lineWidth * (1 - t0 * 0.65));
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === "dark";
      const cy = height * 0.5;
      const cx = -18;
      const maxR = Math.hypot(width * 0.95, height * 0.52);
      const sunRadius = clamp(Math.min(width, height) * 0.088, 52, 86);

      // 1. 深空背景星轨弧
      for (let i = 0; i < starTrails.length; i += 1) {
        const st = starTrails[i];
        const r = st.rRatio * maxR;
        const vis = getVisibleHalfAngle(cx, cy, r);
        const bound = Math.min(Math.PI * 0.56, vis + st.arcLen + 0.08);
        if (!prefersReduced) {
          st.theta -= st.speed * dt;
          if (st.theta < -bound) {
            st.theta += bound * 2;
          }
        }
        const rgb =
          st.tint === "warm"
            ? isDark
              ? "251, 191, 36"
              : "217, 119, 6"
            : isDark
              ? "148, 163, 184"
              : "100, 116, 139";
        const alpha = isDark ? st.alpha : st.alpha * 0.72;
        ctx.beginPath();
        ctx.arc(cx, cy, r, st.theta, st.theta + st.arcLen);
        ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = st.width;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 2. 小行星带（火星与木星之间）
      const beltBaseR = 0.448 * maxR;
      for (let i = 0; i < asteroids.length; i += 1) {
        const ast = asteroids[i];
        const r = beltBaseR + ast.rOffset * maxR;
        const vis = getVisibleHalfAngle(cx, cy, r);
        const bound = Math.min(Math.PI * 0.54, vis + 0.06);
        if (!prefersReduced) {
          ast.theta -= ast.speed * dt;
          if (ast.theta < -bound) {
            ast.theta += bound * 2;
          }
        }
        const ax = cx + r * Math.cos(ast.theta);
        const ay = cy + r * Math.sin(ast.theta);
        if (ax < -4 || ax > width + 4 || ay < -4 || ay > height + 4) continue;
        ctx.beginPath();
        ctx.arc(ax, ay, ast.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(148, 163, 184, ${(ast.alpha * 0.75).toFixed(3)})`
          : `rgba(100, 116, 139, ${(ast.alpha * 0.48).toFixed(3)})`;
        ctx.fill();
      }

      // 3. 八大行星轨道线 + 星轨 + 拟真星球贴图
      if (!prefersReduced) {
        moonPhase -= 0.42 * dt;
        sunSpin += 0.014 * dt;
      }

      for (let i = 0; i < PLANETS.length; i += 1) {
        const p = PLANETS[i];
        const r = p.rRatio * maxR;
        const vis = getVisibleHalfAngle(cx, cy, r);
        const pad = p.trailRad + (p.spriteRadius + 28) / Math.max(40, r);
        const bound = Math.min(Math.PI * 0.55, vis + pad);

        if (!prefersReduced) {
          planetAngles[i] -= p.speed * dt;
          if (planetAngles[i] < -bound) {
            planetAngles[i] += bound * 2;
          }
        }

        const theta = planetAngles[i];

        // 纤细同心轨道圈（右半幅）
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.min(Math.PI * 0.52, vis + 0.05), Math.min(Math.PI * 0.52, vis + 0.05));
        ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.085)" : "rgba(100, 116, 139, 0.11)";
        ctx.lineWidth = 1;
        ctx.stroke();

        const trailRgb = isDark ? p.trailRgbDark : p.trailRgbLight;
        drawTrailArc(
          cx,
          cy,
          r,
          theta,
          p.trailRad,
          trailRgb,
          isDark ? 0.5 : 0.34,
          Math.max(1.5, p.size * 0.28)
        );

        const px = cx + r * Math.cos(theta);
        const py = cy + r * Math.sin(theta);

        if (px < -48 || px > width + 48 || py < -48 || py > height + 48) {
          continue;
        }

        // 柔和氛围光晕
        const glow = ctx.createRadialGradient(px, py, p.size * 0.35, px, py, p.size * 2.1);
        glow.addColorStop(0, `rgba(${trailRgb}, ${isDark ? 0.28 : 0.16})`);
        glow.addColorStop(1, `rgba(${trailRgb}, 0)`);
        ctx.beginPath();
        ctx.arc(px, py, p.size * 2.1, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        const sprite = sprites[p.key];
        const isReady = Boolean(sprite && sprite.complete && sprite.naturalWidth > 0);

        if (isReady && sprite) {
          ctx.save();
          ctx.translate(px, py);
          // 贴图默认左方受光，旋转 theta 后向阳面始终面向最左侧太阳
          ctx.rotate(theta);
          ctx.globalAlpha = isDark ? 0.94 : 0.9;
          ctx.drawImage(
            sprite,
            -p.spriteRadius,
            -p.spriteRadius,
            p.spriteRadius * 2,
            p.spriteRadius * 2
          );
          ctx.restore();
        } else {
          // 贴图未就绪时的平滑兜底圆球
          if (p.hasRings) {
            ctx.beginPath();
            ctx.arc(px, py, p.size * 1.9, 0, Math.PI * 2);
            ctx.strokeStyle = isDark ? "rgba(253, 224, 71, 0.35)" : "rgba(202, 138, 4, 0.35)";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? p.darkColor : p.lightColor;
          ctx.fill();
        }

        // 地球伴行月球
        if (p.hasMoon) {
          const moonOrbitR = p.size + 8.5;
          ctx.beginPath();
          ctx.arc(px, py, moonOrbitR, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.16)" : "rgba(100, 116, 139, 0.18)";
          ctx.lineWidth = 0.7;
          ctx.stroke();

          const mx = px + moonOrbitR * Math.cos(moonPhase);
          const my = py + moonOrbitR * Math.sin(moonPhase);
          const moonSprite = sprites.moon;
          if (moonSprite && moonSprite.complete && moonSprite.naturalWidth > 0) {
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(theta);
            ctx.drawImage(moonSprite, -3.4, -3.4, 6.8, 6.8);
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "#e2e8f0" : "#475569";
            ctx.fill();
          }
        }
      }

      // 4. 最左侧拟真太阳与日冕辉光（仅露右半颗太阳）
      const coronaR = sunRadius * 3.8;
      const corona = ctx.createRadialGradient(cx, cy, sunRadius * 0.35, cx, cy, coronaR);
      if (isDark) {
        corona.addColorStop(0, "rgba(254, 240, 138, 0.42)");
        corona.addColorStop(0.28, "rgba(251, 191, 36, 0.18)");
        corona.addColorStop(0.58, "rgba(245, 158, 11, 0.06)");
        corona.addColorStop(1, "rgba(245, 158, 11, 0)");
      } else {
        corona.addColorStop(0, "rgba(251, 191, 36, 0.28)");
        corona.addColorStop(0.3, "rgba(245, 158, 11, 0.11)");
        corona.addColorStop(0.6, "rgba(217, 119, 6, 0.03)");
        corona.addColorStop(1, "rgba(217, 119, 6, 0)");
      }
      ctx.beginPath();
      ctx.arc(cx, cy, coronaR, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fillStyle = corona;
      ctx.fill();

      const sunSprite = sprites.sun;
      if (sunSprite && sunSprite.complete && sunSprite.naturalWidth > 0) {
        // sun.webp 太阳本体占画布 0.62，因此整图绘制半径约为 sunRadius / 0.62
        const sunDrawR = sunRadius / 0.62;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sunSpin);
        ctx.globalAlpha = isDark ? 0.96 : 0.92;
        ctx.drawImage(sunSprite, -sunDrawR, -sunDrawR, sunDrawR * 2, sunDrawR * 2);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, sunRadius, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
