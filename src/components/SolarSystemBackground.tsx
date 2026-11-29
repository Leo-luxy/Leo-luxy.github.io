"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

interface PlanetDef {
  name: string;
  rRatio: number;
  size: number;
  speed: number;
  trailRad: number;
  initialFactor: number;
  darkColor: string;
  lightColor: string;
  trailRgbDark: string;
  trailRgbLight: string;
  hasMoon?: boolean;
  hasRings?: boolean;
  isJupiter?: boolean;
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
    name: "Mercury",
    rRatio: 0.14,
    size: 3.0,
    speed: 0.048,
    trailRad: 0.62,
    initialFactor: -0.35,
    darkColor: "#cbd5e1",
    lightColor: "#64748b",
    trailRgbDark: "203, 213, 225",
    trailRgbLight: "100, 116, 139",
  },
  {
    name: "Venus",
    rRatio: 0.205,
    size: 4.5,
    speed: 0.036,
    trailRad: 0.56,
    initialFactor: 0.42,
    darkColor: "#fde68a",
    lightColor: "#d97706",
    trailRgbDark: "253, 230, 138",
    trailRgbLight: "217, 119, 6",
  },
  {
    name: "Earth",
    rRatio: 0.28,
    size: 5.0,
    speed: 0.028,
    trailRad: 0.54,
    initialFactor: -0.18,
    darkColor: "#38bdf8",
    lightColor: "#2563eb",
    trailRgbDark: "56, 189, 248",
    trailRgbLight: "37, 99, 235",
    hasMoon: true,
  },
  {
    name: "Mars",
    rRatio: 0.36,
    size: 3.9,
    speed: 0.022,
    trailRad: 0.5,
    initialFactor: 0.58,
    darkColor: "#fb7185",
    lightColor: "#dc2626",
    trailRgbDark: "251, 113, 133",
    trailRgbLight: "220, 38, 38",
  },
  {
    name: "Jupiter",
    rRatio: 0.54,
    size: 9.0,
    speed: 0.014,
    trailRad: 0.46,
    initialFactor: -0.45,
    darkColor: "#fdba74",
    lightColor: "#b45309",
    trailRgbDark: "253, 186, 116",
    trailRgbLight: "180, 83, 9",
    isJupiter: true,
  },
  {
    name: "Saturn",
    rRatio: 0.67,
    size: 7.6,
    speed: 0.011,
    trailRad: 0.42,
    initialFactor: 0.24,
    darkColor: "#fcd34d",
    lightColor: "#ca8a04",
    trailRgbDark: "252, 211, 77",
    trailRgbLight: "202, 138, 4",
    hasRings: true,
  },
  {
    name: "Uranus",
    rRatio: 0.79,
    size: 5.7,
    speed: 0.0085,
    trailRad: 0.38,
    initialFactor: -0.62,
    darkColor: "#67e8f9",
    lightColor: "#0891b2",
    trailRgbDark: "103, 232, 249",
    trailRgbLight: "8, 145, 178",
  },
  {
    name: "Neptune",
    rRatio: 0.91,
    size: 5.5,
    speed: 0.0068,
    trailRad: 0.35,
    initialFactor: 0.14,
    darkColor: "#818cf8",
    lightColor: "#4f46e5",
    trailRgbDark: "129, 140, 248",
    trailRgbLight: "79, 70, 229",
  },
];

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

    const sunX = -16;
    const initMaxR = Math.hypot(width * 0.95, height * 0.52);

    // 各行星初始角度错落分布于右半幅可见区间
    const planetAngles = PLANETS.map((p) => {
      const r = p.rRatio * initMaxR;
      const vis = getVisibleHalfAngle(sunX, height * 0.5, r);
      return p.initialFactor * Math.max(0.28, vis * 0.85);
    });

    // 深空背景星轨弧
    const starTrails: StarTrail[] = Array.from({ length: 48 }, (_, i) => ({
      rRatio: 0.12 + ((i * 0.019) % 0.96),
      theta: ((i * 0.618) % 1) * Math.PI - Math.PI * 0.5,
      arcLen: 0.14 + (i % 5) * 0.055,
      alpha: 0.06 + (i % 4) * 0.035,
      width: 0.65 + (i % 3) * 0.25,
      speed: 0.004 + (i % 5) * 0.0014,
      tint: i % 5 === 0 ? "warm" : "cool",
    }));

    // 火星与木星之间稀疏小行星带微粒
    const asteroids: AsteroidGrain[] = Array.from({ length: 110 }, (_, i) => ({
      rOffset: -0.028 + ((i * 0.0097) % 0.056),
      theta: (((i * 0.381966) % 1) - 0.5) * Math.PI * 0.92,
      speed: 0.0165 + (i % 4) * 0.0012,
      size: 0.8 + (i % 3) * 0.45,
      alpha: 0.18 + (i % 4) * 0.08,
    }));

    let moonPhase = 0.6;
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
        // 逆时针公转（theta 递减），星轨沿顺时针尾随在 [headTheta, headTheta + trailRad]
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
      const cx = -16;
      const maxR = Math.hypot(width * 0.95, height * 0.52);
      const sunRadius = clamp(Math.min(width, height) * 0.075, 42, 76);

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

      // 2. 小行星带（位于火星与木星轨道之间）
      const beltBaseR = 0.445 * maxR;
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

      // 3. 八大行星轨道线 + 渐变星轨 + 行星本体
      if (!prefersReduced) {
        moonPhase -= 0.42 * dt;
      }

      for (let i = 0; i < PLANETS.length; i += 1) {
        const p = PLANETS[i];
        const r = p.rRatio * maxR;
        const vis = getVisibleHalfAngle(cx, cy, r);
        const pad = p.trailRad + (p.size + 28) / Math.max(40, r);
        const bound = Math.min(Math.PI * 0.55, vis + pad);

        if (!prefersReduced) {
          planetAngles[i] -= p.speed * dt;
          if (planetAngles[i] < -bound) {
            planetAngles[i] += bound * 2;
          }
        }

        const theta = planetAngles[i];

        // 纤细同心轨道圈（仅绘制右侧半幅）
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
          isDark ? 0.52 : 0.36,
          Math.max(1.5, p.size * 0.42)
        );

        const px = cx + r * Math.cos(theta);
        const py = cy + r * Math.sin(theta);

        if (px < -40 || px > width + 40 || py < -40 || py > height + 40) {
          continue;
        }

        // 土星光环（俯视双环）
        if (p.hasRings) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, p.size * 2.05, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(253, 224, 71, 0.38)" : "rgba(202, 138, 4, 0.35)";
          ctx.lineWidth = 2.1;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(px, py, p.size * 1.55, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(253, 224, 71, 0.24)" : "rgba(202, 138, 4, 0.24)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }

        // 行星外晕
        const glow = ctx.createRadialGradient(px, py, p.size * 0.2, px, py, p.size * 2.6);
        glow.addColorStop(0, `rgba(${trailRgb}, ${isDark ? 0.45 : 0.28})`);
        glow.addColorStop(1, `rgba(${trailRgb}, 0)`);
        ctx.beginPath();
        ctx.arc(px, py, p.size * 2.6, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        // 行星本体
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isDark ? p.darkColor : p.lightColor;
        ctx.fill();

        // 木星云带细节
        if (p.isJupiter) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = isDark ? "rgba(180, 83, 9, 0.32)" : "rgba(120, 53, 15, 0.26)";
          ctx.fillRect(px - p.size, py - 3.2, p.size * 2, 1.8);
          ctx.fillRect(px - p.size, py + 1.5, p.size * 2, 1.5);
          ctx.restore();
        }

        // 地球伴行月球
        if (p.hasMoon) {
          const moonR = p.size + 6.5;
          ctx.beginPath();
          ctx.arc(px, py, moonR, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.18)" : "rgba(100, 116, 139, 0.2)";
          ctx.lineWidth = 0.7;
          ctx.stroke();

          const mx = px + moonR * Math.cos(moonPhase);
          const my = py + moonR * Math.sin(moonPhase);
          ctx.beginPath();
          ctx.arc(mx, my, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? "#e2e8f0" : "#475569";
          ctx.fill();
        }
      }

      // 4. 最左侧太阳与日冕辉光（整体仅露右半幅星系）
      const coronaR = sunRadius * 4.4;
      const corona = ctx.createRadialGradient(cx, cy, sunRadius * 0.25, cx, cy, coronaR);
      if (isDark) {
        corona.addColorStop(0, "rgba(254, 240, 138, 0.55)");
        corona.addColorStop(0.22, "rgba(251, 191, 36, 0.24)");
        corona.addColorStop(0.52, "rgba(245, 158, 11, 0.08)");
        corona.addColorStop(1, "rgba(245, 158, 11, 0)");
      } else {
        corona.addColorStop(0, "rgba(251, 191, 36, 0.34)");
        corona.addColorStop(0.25, "rgba(245, 158, 11, 0.14)");
        corona.addColorStop(0.55, "rgba(217, 119, 6, 0.04)");
        corona.addColorStop(1, "rgba(217, 119, 6, 0)");
      }
      ctx.beginPath();
      ctx.arc(cx, cy, coronaR, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fillStyle = corona;
      ctx.fill();

      const sunCore = ctx.createRadialGradient(cx + sunRadius * 0.15, cy, 4, cx, cy, sunRadius);
      if (isDark) {
        sunCore.addColorStop(0, "#fef9c3");
        sunCore.addColorStop(0.6, "#fbbf24");
        sunCore.addColorStop(1, "#f59e0b");
      } else {
        sunCore.addColorStop(0, "#fef08a");
        sunCore.addColorStop(0.65, "#f59e0b");
        sunCore.addColorStop(1, "#d97706");
      }
      ctx.beginPath();
      ctx.arc(cx, cy, sunRadius, -Math.PI * 0.5, Math.PI * 0.5);
      ctx.fillStyle = sunCore;
      ctx.fill();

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
