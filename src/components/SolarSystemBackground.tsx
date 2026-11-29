"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "@/context/ThemeContext";

interface PlanetDef {
  key: string;
  name: string;
  rRatio: number;
  size: number;
  ringRadius?: number;
  orbitSpeed: number;
  spinSpeed: number;
  trailRad: number;
  initialFactor: number;
  darkColor: string;
  lightColor: string;
  trailRgbDark: string;
  trailRgbLight: string;
  rimColor: string;
  hasMoon?: boolean;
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

interface ProminenceDef {
  baseAngle: number;
  spanRad: number;
  height: number;
  speed: number;
  phase: number;
  skew: number;
}

interface SolarSpark {
  angle: number;
  distRatio: number;
  speed: number;
  size: number;
  phase: number;
}

const PLANETS: PlanetDef[] = [
  {
    key: "mercury",
    name: "Mercury",
    rRatio: 0.195,
    size: 10.0,
    orbitSpeed: 0.036,
    spinSpeed: 0.22,
    trailRad: 0.58,
    initialFactor: -0.34,
    darkColor: "#cbd5e1",
    lightColor: "#64748b",
    trailRgbDark: "203, 213, 225",
    trailRgbLight: "100, 116, 139",
    rimColor: "226, 232, 240",
  },
  {
    key: "venus",
    name: "Venus",
    rRatio: 0.27,
    size: 14.2,
    orbitSpeed: 0.028,
    spinSpeed: -0.18, // 金星逆向自转
    trailRad: 0.54,
    initialFactor: 0.42,
    darkColor: "#fde68a",
    lightColor: "#d97706",
    trailRgbDark: "253, 230, 138",
    trailRgbLight: "217, 119, 6",
    rimColor: "254, 240, 138",
  },
  {
    key: "earth",
    name: "Earth",
    rRatio: 0.355,
    size: 16.0,
    orbitSpeed: 0.022,
    spinSpeed: 0.42,
    trailRad: 0.5,
    initialFactor: -0.16,
    darkColor: "#38bdf8",
    lightColor: "#2563eb",
    trailRgbDark: "56, 189, 248",
    trailRgbLight: "37, 99, 235",
    rimColor: "125, 211, 252",
    hasMoon: true,
  },
  {
    key: "mars",
    name: "Mars",
    rRatio: 0.44,
    size: 12.6,
    orbitSpeed: 0.0175,
    spinSpeed: 0.38,
    trailRad: 0.46,
    initialFactor: 0.56,
    darkColor: "#fb7185",
    lightColor: "#dc2626",
    trailRgbDark: "251, 113, 133",
    trailRgbLight: "220, 38, 38",
    rimColor: "253, 186, 116",
  },
  {
    key: "jupiter",
    name: "Jupiter",
    rRatio: 0.605,
    size: 26.0,
    orbitSpeed: 0.0115,
    spinSpeed: 0.58, // 木星快速自转
    trailRad: 0.42,
    initialFactor: -0.44,
    darkColor: "#fdba74",
    lightColor: "#b45309",
    trailRgbDark: "253, 186, 116",
    trailRgbLight: "180, 83, 9",
    rimColor: "254, 215, 170",
  },
  {
    key: "saturn",
    name: "Saturn",
    rRatio: 0.74,
    size: 21.0,
    ringRadius: 43.0,
    orbitSpeed: 0.0088,
    spinSpeed: 0.5,
    trailRad: 0.38,
    initialFactor: 0.24,
    darkColor: "#fcd34d",
    lightColor: "#ca8a04",
    trailRgbDark: "252, 211, 77",
    trailRgbLight: "202, 138, 4",
    rimColor: "253, 230, 138",
  },
  {
    key: "uranus",
    name: "Uranus",
    rRatio: 0.85,
    size: 16.8,
    orbitSpeed: 0.0068,
    spinSpeed: -0.32,
    trailRad: 0.34,
    initialFactor: -0.6,
    darkColor: "#67e8f9",
    lightColor: "#0891b2",
    trailRgbDark: "103, 232, 249",
    trailRgbLight: "8, 145, 178",
    rimColor: "165, 243, 252",
  },
  {
    key: "neptune",
    name: "Neptune",
    rRatio: 0.945,
    size: 16.2,
    orbitSpeed: 0.0054,
    spinSpeed: 0.35,
    trailRad: 0.32,
    initialFactor: 0.14,
    darkColor: "#818cf8",
    lightColor: "#4f46e5",
    trailRgbDark: "129, 140, 248",
    trailRgbLight: "79, 70, 229",
    rimColor: "147, 197, 253",
  },
];

const SPRITE_KEYS = [
  "sun",
  "sun-turbulence",
  "mercury",
  "venus",
  "earth",
  "moon",
  "mars",
  "jupiter",
  "saturn",
  "saturn-rings",
  "uranus",
  "neptune",
] as const;

const PROMINENCES: ProminenceDef[] = [
  { baseAngle: -0.95, spanRad: 0.22, height: 34, speed: 0.72, phase: 0.2, skew: 0.12 },
  { baseAngle: -0.52, spanRad: 0.26, height: 42, speed: 0.58, phase: 1.7, skew: -0.15 },
  { baseAngle: -0.16, spanRad: 0.20, height: 30, speed: 0.85, phase: 3.1, skew: 0.09 },
  { baseAngle: 0.22, spanRad: 0.28, height: 46, speed: 0.52, phase: 4.4, skew: -0.14 },
  { baseAngle: 0.62, spanRad: 0.24, height: 36, speed: 0.68, phase: 2.5, skew: 0.16 },
  { baseAngle: 0.98, spanRad: 0.20, height: 28, speed: 0.79, phase: 5.1, skew: -0.10 },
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

    const initSunR = clamp(Math.min(width, height) * 0.145, 88, 136);
    const initCx = -initSunR * 0.22;
    const initMaxR = Math.hypot(width * 0.96, height * 0.52);

    const planetAngles = PLANETS.map((p) => {
      const r = p.rRatio * initMaxR;
      const vis = getVisibleHalfAngle(initCx, height * 0.5, r);
      return p.initialFactor * Math.max(0.28, vis * 0.85);
    });

    const spinAngles = PLANETS.map((_, i) => i * 0.85);

    const starTrails: StarTrail[] = Array.from({ length: 48 }, (_, i) => ({
      rRatio: 0.14 + ((i * 0.019) % 0.94),
      theta: ((i * 0.618) % 1) * Math.PI - Math.PI * 0.5,
      arcLen: 0.14 + (i % 5) * 0.055,
      alpha: 0.06 + (i % 4) * 0.032,
      width: 0.65 + (i % 3) * 0.25,
      speed: 0.004 + (i % 5) * 0.0014,
      tint: i % 5 === 0 ? "warm" : "cool",
    }));

    const asteroids: AsteroidGrain[] = Array.from({ length: 110 }, (_, i) => ({
      rOffset: -0.025 + ((i * 0.0087) % 0.05),
      theta: (((i * 0.381966) % 1) - 0.5) * Math.PI * 0.92,
      speed: 0.0145 + (i % 4) * 0.0012,
      size: 0.9 + (i % 3) * 0.5,
      alpha: 0.18 + (i % 4) * 0.08,
    }));

    const solarSparks: SolarSpark[] = Array.from({ length: 24 }, (_, i) => ({
      angle: ((i / 23) - 0.5) * Math.PI * 1.18,
      distRatio: (i * 0.37) % 1,
      speed: 0.16 + (i % 5) * 0.045,
      size: 1.2 + (i % 3) * 0.7,
      phase: i * 0.7,
    }));

    let moonPhase = 0.6;
    let sunSpin = 0;
    let sunTurbSpin = 0;
    let timeSec = 0;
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
        ctx.lineWidth = Math.max(0.8, lineWidth * (1 - t0 * 0.65));
        ctx.lineCap = "round";
        ctx.stroke();
      }
    };

    const drawPlanetLighting = (
      px: number,
      py: number,
      radius: number,
      theta: number,
      rimColor: string,
      isDark: boolean
    ) => {
      ctx.save();
      ctx.translate(px, py);
      // 旋转至 -x 指向太阳方向
      ctx.rotate(theta);

      ctx.beginPath();
      ctx.arc(0, 0, radius + 0.5, 0, Math.PI * 2);
      ctx.clip();

      // 向阳亮面在左侧 (-radius * 0.42, 0)，背阳夜面在右侧形成真实明暗交界线
      const shadeGrad = ctx.createRadialGradient(
        -radius * 0.45,
        0,
        radius * 0.25,
        radius * 0.1,
        0,
        radius * 1.38
      );
      shadeGrad.addColorStop(0, "rgba(255, 255, 255, 0.06)");
      shadeGrad.addColorStop(0.42, "rgba(15, 23, 42, 0)");
      shadeGrad.addColorStop(0.74, isDark ? "rgba(2, 6, 23, 0.42)" : "rgba(15, 23, 42, 0.28)");
      shadeGrad.addColorStop(1, isDark ? "rgba(2, 6, 23, 0.64)" : "rgba(15, 23, 42, 0.44)");

      ctx.fillStyle = shadeGrad;
      ctx.fillRect(-radius - 1, -radius - 1, (radius + 1) * 2, (radius + 1) * 2);

      // 向阳边缘一弯大气散射亮弧
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, radius - 0.8), Math.PI * 0.64, Math.PI * 1.36);
      ctx.strokeStyle = `rgba(${rimColor}, ${isDark ? 0.42 : 0.34})`;
      ctx.lineWidth = Math.max(1.1, radius * 0.11);
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.restore();
    };

    const drawSolarFireWaves = (
      cx: number,
      cy: number,
      sunRadius: number,
      t: number,
      isDark: boolean
    ) => {
      // 1. 广域暖金日冕呼吸光晕
      const coronaR = sunRadius * 3.4;
      const corona = ctx.createRadialGradient(cx, cy, sunRadius * 0.45, cx, cy, coronaR);
      if (isDark) {
        corona.addColorStop(0, "rgba(254, 240, 138, 0.44)");
        corona.addColorStop(0.26, "rgba(251, 146, 60, 0.22)");
        corona.addColorStop(0.55, "rgba(234, 88, 12, 0.07)");
        corona.addColorStop(1, "rgba(234, 88, 12, 0)");
      } else {
        corona.addColorStop(0, "rgba(251, 191, 36, 0.32)");
        corona.addColorStop(0.28, "rgba(245, 158, 11, 0.14)");
        corona.addColorStop(0.6, "rgba(234, 88, 12, 0.04)");
        corona.addColorStop(1, "rgba(234, 88, 12, 0)");
      }
      ctx.beginPath();
      ctx.arc(cx, cy, coronaR, -Math.PI * 0.62, Math.PI * 0.62);
      ctx.fillStyle = corona;
      ctx.fill();

      // 2. 三层连续翻涌的色球层火浪多边形
      const flameLayers = [
        {
          baseAmp: sunRadius * 0.17,
          minExt: sunRadius * 0.06,
          freqShift: 0.0,
          speedScale: 1.0,
          fillDark: "rgba(234, 88, 12, 0.34)",
          fillLight: "rgba(234, 88, 12, 0.24)",
        },
        {
          baseAmp: sunRadius * 0.115,
          minExt: sunRadius * 0.035,
          freqShift: 1.4,
          speedScale: -1.25,
          fillDark: "rgba(245, 158, 11, 0.48)",
          fillLight: "rgba(245, 158, 11, 0.36)",
        },
        {
          baseAmp: sunRadius * 0.068,
          minExt: sunRadius * 0.015,
          freqShift: 2.7,
          speedScale: 1.55,
          fillDark: "rgba(254, 240, 138, 0.62)",
          fillLight: "rgba(251, 191, 36, 0.48)",
        },
      ];

      const steps = 110;
      const aMin = -Math.PI * 0.64;
      const aMax = Math.PI * 0.64;

      for (const layer of flameLayers) {
        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const frac = s / steps;
          const a = aMin + (aMax - aMin) * frac;
          const wave =
            0.42 * Math.sin(a * 8 - t * 2.1 * layer.speedScale + layer.freqShift) +
            0.30 * Math.sin(a * 15 + t * 2.9 * layer.speedScale + layer.freqShift * 1.7) +
            0.18 * Math.sin(a * 24 - t * 4.1 * layer.speedScale) +
            0.10 * Math.cos(a * 5 + t * 1.2);
          const normWave = (wave + 1) * 0.5; // [0, 1]
          const rOut = sunRadius * 0.96 + layer.minExt + Math.pow(normWave, 1.35) * layer.baseAmp;
          const px = cx + rOut * Math.cos(a);
          const py = cy + rOut * Math.sin(a);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let s = steps; s >= 0; s -= 1) {
          const frac = s / steps;
          const a = aMin + (aMax - aMin) * frac;
          const rIn = sunRadius * 0.86;
          ctx.lineTo(cx + rIn * Math.cos(a), cy + rIn * Math.sin(a));
        }
        ctx.closePath();
        ctx.fillStyle = isDark ? layer.fillDark : layer.fillLight;
        ctx.fill();
      }

      // 3. 磁力线拱形日珥火环（Solar Prominences）
      for (const prom of PROMINENCES) {
        const pulse = 0.55 + 0.45 * Math.sin(t * prom.speed + prom.phase);
        const angleDrift = prom.baseAngle + Math.sin(t * 0.25 + prom.phase) * 0.05;
        const a1 = angleDrift - prom.spanRad * 0.5;
        const a2 = angleDrift + prom.spanRad * 0.5;
        const rBase = sunRadius * 0.95;

        const x1 = cx + rBase * Math.cos(a1);
        const y1 = cy + rBase * Math.sin(a1);
        const x2 = cx + rBase * Math.cos(a2);
        const y2 = cy + rBase * Math.sin(a2);

        const peakR = sunRadius + (prom.height * (sunRadius / 115)) * (0.45 + 0.7 * pulse);
        const midA = angleDrift + prom.skew * pulse;
        const cpx = cx + peakR * Math.cos(midA);
        const cpy = cy + peakR * Math.sin(midA);

        const grad = ctx.createRadialGradient(cx, cy, sunRadius * 0.9, cx, cy, peakR);
        if (isDark) {
          grad.addColorStop(0, `rgba(254, 240, 138, ${(0.55 * pulse).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(251, 146, 60, ${(0.45 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(239, 68, 68, 0.08)");
        } else {
          grad.addColorStop(0, `rgba(245, 158, 11, ${(0.45 * pulse).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(234, 88, 12, ${(0.38 * pulse).toFixed(3)})`);
          grad.addColorStop(1, "rgba(220, 38, 38, 0.08)");
        }

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cpx, cpy, x2, y2);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4 + 2.2 * pulse;
        ctx.lineCap = "round";
        ctx.stroke();

        // 内核高光线
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(
          cx + (peakR * 0.96) * Math.cos(midA),
          cy + (peakR * 0.96) * Math.sin(midA),
          x2,
          y2
        );
        ctx.strokeStyle = isDark
          ? `rgba(254, 249, 195, ${(0.4 * pulse).toFixed(3)})`
          : `rgba(251, 191, 36, ${(0.35 * pulse).toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.restore();
      }

      // 4. 火浪边缘飘散的微粒火星
      for (const sp of solarSparks) {
        const progress = prefersReduced ? sp.distRatio : (sp.distRatio + t * sp.speed) % 1;
        const r = sunRadius * (0.98 + progress * 0.44);
        const a = sp.angle + Math.sin(t * 1.4 + sp.phase) * 0.05;
        const sx = cx + r * Math.cos(a);
        const sy = cy + r * Math.sin(a);
        if (sx < 0) continue;
        const alpha = Math.sin(progress * Math.PI) * (isDark ? 0.65 : 0.45);
        ctx.beginPath();
        ctx.arc(sx, sy, sp.size * (1 - progress * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(251, 191, 36, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 5. 顶层双贴图差速沸腾太阳本体
      const sunSprite = sprites.sun;
      const turbSprite = sprites["sun-turbulence"];

      if (sunSprite && sunSprite.complete && sunSprite.naturalWidth > 0) {
        // sun.webp 太阳本体占画布 0.78
        const sunDrawR = sunRadius / 0.78;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sunSpin);
        ctx.globalAlpha = isDark ? 0.98 : 0.94;
        ctx.drawImage(sunSprite, -sunDrawR, -sunDrawR, sunDrawR * 2, sunDrawR * 2);
        ctx.restore();

        if (turbSprite && turbSprite.complete && turbSprite.naturalWidth > 0) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(sunTurbSpin);
          ctx.globalCompositeOperation = isDark ? "lighter" : "source-over";
          ctx.globalAlpha = isDark ? 0.55 : 0.35;
          ctx.drawImage(turbSprite, -sunDrawR, -sunDrawR, sunDrawR * 2, sunDrawR * 2);
          ctx.restore();
        }
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, sunRadius, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      if (!prefersReduced) {
        timeSec += dt;
        moonPhase -= 0.44 * dt;
        sunSpin += 0.022 * dt;
        sunTurbSpin -= 0.036 * dt;
      }

      ctx.clearRect(0, 0, width, height);

      const isDark = themeRef.current === "dark";
      const cy = height * 0.5;
      const sunRadius = clamp(Math.min(width, height) * 0.145, 88, 136);
      const cx = -sunRadius * 0.22;
      const maxR = Math.hypot(width * 0.96, height * 0.52);

      // 1. 深空背景长曝光星轨弧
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
      const beltBaseR = 0.515 * maxR;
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

      // 3. 八大行星轨道线 + 星轨 + 俯视自转拟真球体 + 动态向阳面光照
      for (let i = 0; i < PLANETS.length; i += 1) {
        const p = PLANETS[i];
        const r = p.rRatio * maxR;
        const vis = getVisibleHalfAngle(cx, cy, r);
        const outerR = p.ringRadius || p.size;
        const pad = p.trailRad + (outerR + 28) / Math.max(40, r);
        const bound = Math.min(Math.PI * 0.55, vis + pad);

        if (!prefersReduced) {
          planetAngles[i] -= p.orbitSpeed * dt;
          if (planetAngles[i] < -bound) {
            planetAngles[i] += bound * 2;
          }
          spinAngles[i] += p.spinSpeed * dt;
        }

        const theta = planetAngles[i];

        // 纤细同心轨道圈
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.min(Math.PI * 0.52, vis + 0.05), Math.min(Math.PI * 0.52, vis + 0.05));
        ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.09)" : "rgba(100, 116, 139, 0.11)";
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
          Math.max(2.0, p.size * 0.24)
        );

        const px = cx + r * Math.cos(theta);
        const py = cy + r * Math.sin(theta);

        if (px < -60 || px > width + 60 || py < -60 || py > height + 60) {
          continue;
        }

        // 土星独立正俯视卡西尼光环（底层旋转 + 背日阴影）
        if (p.ringRadius) {
          const ringsSprite = sprites["saturn-rings"];
          if (ringsSprite && ringsSprite.complete && ringsSprite.naturalWidth > 0) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(spinAngles[i] * 0.45);
            ctx.globalAlpha = isDark ? 0.92 : 0.88;
            ctx.drawImage(
              ringsSprite,
              -p.ringRadius,
              -p.ringRadius,
              p.ringRadius * 2,
              p.ringRadius * 2
            );
            ctx.restore();

            // 土星本体在背日侧投在光环上的柔和影子
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(theta);
            const ringShadow = ctx.createLinearGradient(0, 0, p.ringRadius, 0);
            ringShadow.addColorStop(0, isDark ? "rgba(2, 6, 23, 0.65)" : "rgba(15, 23, 42, 0.42)");
            ringShadow.addColorStop(1, "rgba(2, 6, 23, 0)");
            ctx.fillStyle = ringShadow;
            ctx.beginPath();
            ctx.arc(0, 0, p.ringRadius * 0.96, -0.45, 0.45);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }

        // 行星柔和氛围光晕
        const glow = ctx.createRadialGradient(px, py, p.size * 0.4, px, py, p.size * 1.9);
        glow.addColorStop(0, `rgba(${trailRgb}, ${isDark ? 0.26 : 0.14})`);
        glow.addColorStop(1, `rgba(${trailRgb}, 0)`);
        ctx.beginPath();
        ctx.arc(px, py, p.size * 1.9, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        const sprite = sprites[p.key];
        const isReady = Boolean(sprite && sprite.complete && sprite.naturalWidth > 0);
        // 贴图球体占画布 0.94
        const drawR = p.size / 0.94;

        if (isReady && sprite) {
          ctx.save();
          ctx.translate(px, py);
          // 真实俯视绕极轴自转
          ctx.rotate(spinAngles[i]);
          ctx.globalAlpha = isDark ? 0.96 : 0.92;
          ctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
          ctx.restore();

          // 叠加实时朝向最左侧太阳的半球立体明暗与大气边缘光
          drawPlanetLighting(px, py, p.size, theta, p.rimColor, isDark);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? p.darkColor : p.lightColor;
          ctx.fill();
        }

        // 地球伴行月球（同步自转 + 实时光照）
        if (p.hasMoon) {
          const moonOrbitR = p.size + 11.0;
          ctx.beginPath();
          ctx.arc(px, py, moonOrbitR, 0, Math.PI * 2);
          ctx.strokeStyle = isDark ? "rgba(148, 163, 184, 0.17)" : "rgba(100, 116, 139, 0.18)";
          ctx.lineWidth = 0.75;
          ctx.stroke();

          const mx = px + moonOrbitR * Math.cos(moonPhase);
          const my = py + moonOrbitR * Math.sin(moonPhase);
          const moonSize = 4.6;
          const moonDrawR = moonSize / 0.94;
          const moonSprite = sprites.moon;

          if (moonSprite && moonSprite.complete && moonSprite.naturalWidth > 0) {
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(moonPhase);
            ctx.drawImage(moonSprite, -moonDrawR, -moonDrawR, moonDrawR * 2, moonDrawR * 2);
            ctx.restore();
            drawPlanetLighting(mx, my, moonSize, theta, "226, 232, 240", isDark);
          } else {
            ctx.beginPath();
            ctx.arc(mx, my, moonSize, 0, Math.PI * 2);
            ctx.fillStyle = isDark ? "#e2e8f0" : "#475569";
            ctx.fill();
          }
        }
      }

      // 4. 最左侧太阳（放大比例 + 真实日珥火浪 + 双层差速表面）
      drawSolarFireWaves(cx, cy, sunRadius, timeSec, isDark);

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
