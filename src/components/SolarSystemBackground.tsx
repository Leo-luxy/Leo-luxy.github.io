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

interface EruptionSlot {
  active: boolean;
  angle: number; // 太阳右侧可见边缘极角 [-0.95, +0.95]
  clip: 0 | 1 | 2; // 对应 3 组真实 SDO 观测序列
  mirror: 1 | -1; // 随机镜像翻转切向方向，扩展为 6 种真实形态
  reachScale: number; // 径向高度缩放 (0.74 ~ 0.96，保持克制精致望远镜尺度)
  span: number; // 切向张角跨度 (0.50 ~ 0.66 rad)
  elapsed: number;
  duration: number; // 5.8 ~ 7.4 秒
  cooldown: number;
}

const PLANETS: PlanetDef[] = [
  {
    key: "mercury",
    name: "Mercury",
    rRatio: 0.195,
    size: 10.0,
    orbitSpeed: 0.036,
    spinSpeed: -0.15,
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
    spinSpeed: 0.1,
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
    spinSpeed: -0.44,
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
    spinSpeed: -0.42,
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
    spinSpeed: -0.76,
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
    spinSpeed: -0.64,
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
    spinSpeed: 0.45,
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
    spinSpeed: -0.5,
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
  "sdo-prominence-atlas",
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

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_SRC = `
precision highp float;

uniform vec2 u_sunCenter;
uniform float u_sunRadius;
uniform float u_time;
uniform float u_isDark;
uniform float u_hasSunTex;
uniform sampler2D u_sunTex;
uniform float u_hasPromTex;
uniform sampler2D u_promTex;
uniform vec4 u_erupt0;     // (angle, progress, reachScale, span)
uniform vec4 u_erupt0Meta; // (active, clipIdx, mirror, 0.0)
uniform vec4 u_erupt1;
uniform vec4 u_erupt1Meta;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.04 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}

vec2 rot2(vec2 v, float a) {
  float c = cos(a);
  float s = sin(a);
  return vec2(v.x * c - v.y * s, v.x * s + v.y * c);
}

// SDO 304A 黑体热辐射色谱：深暗赤红 -> 炽烈朱砂橙 -> 金黄 -> 耀斑白金
vec3 solarColorRamp(float t, float isDark) {
  t = clamp(t, 0.0, 1.35);
  vec3 c0 = isDark > 0.5 ? vec3(0.36, 0.04, 0.01) : vec3(0.54, 0.08, 0.01);
  vec3 c1 = vec3(0.84, 0.20, 0.03);
  vec3 c2 = isDark > 0.5 ? vec3(0.96, 0.46, 0.07) : vec3(0.92, 0.36, 0.04);
  vec3 c3 = isDark > 0.5 ? vec3(1.00, 0.80, 0.24) : vec3(0.98, 0.64, 0.10);
  vec3 c4 = isDark > 0.5 ? vec3(1.00, 0.97, 0.82) : vec3(1.00, 0.90, 0.48);

  vec3 col = mix(c0, c1, smoothstep(0.0, 0.26, t));
  col = mix(col, c2, smoothstep(0.24, 0.58, t));
  col = mix(col, c3, smoothstep(0.55, 0.88, t));
  col = mix(col, c4, smoothstep(0.85, 1.20, t));
  return col;
}

vec4 samplePromTile(float tileIdx, float localU, float localV) {
  float uSafe = clamp(localU, 0.75 / 256.0, 1.0 - 0.75 / 256.0);
  float vSafe = clamp(localV, 0.75 / 85.0, 1.0 - 0.75 / 85.0);
  float col = mod(tileIdx, 8.0);
  float row = floor(tileIdx / 8.0);
  vec2 uv = vec2((col + uSafe) * (256.0 / 2048.0), (row + vSafe) * (85.0 / 1024.0));
  return texture2D(u_promTex, uv);
}

// 采样 NASA SDO 304A 真实观测序列图集并作 60fps 帧间线性插值
vec4 evalRealSdoProminence(vec2 p, float d, vec4 erupt, vec4 meta) {
  if (u_hasPromTex < 0.5 || meta.x < 0.5) return vec4(0.0);

  float angle = erupt.x;
  float progress = clamp(erupt.y, 0.0, 1.0);
  float reachScale = erupt.z;
  float span = erupt.w;
  float clipIdx = meta.y;
  float mirror = meta.z;

  float fragAng = atan(p.y, p.x);
  float da = atan(sin(fragAng - angle), cos(fragAng - angle));
  float localU = da / max(span, 0.1) + 0.5;
  if (mirror < 0.0) {
    localU = 1.0 - localU;
  }

  // 以 d = 1.000 为不动点作径向缩放，确保任何 reachScale 下两脚紧连太阳边缘
  float rhoEquiv = 1.0 + (d - 1.0) / max(reachScale, 0.25);
  float localV = (rhoEquiv - 1.0) / 0.36 + 0.09;
  if (localU <= 0.0 || localU >= 1.0 || localV <= 0.0 || localV >= 1.0) return vec4(0.0);

  float fPos = clamp(progress, 0.0, 0.9999) * 31.0;
  float f0 = floor(fPos);
  float f1 = min(31.0, f0 + 1.0);
  float fMix = fPos - f0;
  float baseTile = clipIdx * 32.0;

  vec4 s0 = samplePromTile(baseTile + f0, localU, localV);
  vec4 s1 = samplePromTile(baseTile + f1, localU, localV);
  vec4 s = mix(s0, s1, fMix);
  if (s.a <= 0.002) return vec4(0.0);

  float lum = dot(s.rgb, vec3(0.35, 0.45, 0.20));
  vec3 rampDark = solarColorRamp(0.24 + lum * 1.15, 1.0);
  vec3 rampLight = solarColorRamp(0.18 + lum * 1.05, 0.0);
  vec3 promCol = u_isDark > 0.5 ? mix(s.rgb * 1.15, rampDark, 0.45) : rampLight;
  float promAlpha = clamp(u_isDark > 0.5 ? s.a : s.a * 1.25, 0.0, 1.0);

  return vec4(promCol, promAlpha);
}

void main() {
  vec2 p = (gl_FragCoord.xy - u_sunCenter) / u_sunRadius;
  p.y = -p.y;

  float d = length(p);
  if (d > 1.95) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec2 dir = p / max(d, 0.0001);

  // 轻柔连续流场用于表面沸腾米粒与细火浪微颤
  vec2 flow = dir * 4.0 - dir * (u_time * 0.28);
  vec2 warp = vec2(
    fbm(flow + vec2(1.7, 9.2) + 0.10 * u_time),
    fbm(flow + vec2(8.3, 2.8) - 0.09 * u_time)
  );

  // 1. 干净、圆润、锐利的太阳球体表面 (d <= 1.0)
  float diskMask = 1.0 - smoothstep(0.988, 1.005, d);
  vec3 photosphereCol = vec3(0.0);
  if (diskMask > 0.001) {
    float nz = sqrt(max(0.0, 1.0 - min(d, 1.0) * min(d, 1.0)));
    vec2 rotP = rot2(p, u_time * 0.022);
    float gran = fbm(rotP * 8.5 + warp * 1.15);
    float activePlage = smoothstep(0.60, 0.90, fbm(rotP * 3.6 - warp * 0.7 + u_time * 0.03));

    vec3 baseTex = vec3(0.90, 0.44, 0.09);
    if (u_hasSunTex > 0.5) {
      vec2 uv = 0.5 + rotP * 0.39 + (warp - 0.5) * 0.014;
      baseTex = texture2D(u_sunTex, clamp(uv, 0.02, 0.98)).rgb;
    }

    float limb = 0.44 + 0.62 * pow(nz, 0.48);
    float temp = 0.52 + 0.36 * gran + 0.38 * activePlage;
    vec3 procSun = solarColorRamp(temp * limb, u_isDark);
    photosphereCol = mix(baseTex * (0.76 + 0.40 * gran) * limb, procSun, 0.54);

    // 紧贴圆周的极窄色球层亮边（模仿 SDO 304A 边缘轮廓，绝无毛刺）
    float crispRim = smoothstep(0.86, 1.0, d) * 0.24;
    photosphereCol = mix(photosphereCol, solarColorRamp(0.76 + 0.2 * gran, u_isDark), crispRim);
  }

  // 2. 紧贴干净边缘的薄层大气微光晕（3%-6% 半径厚度）+ 柔和淡日冕
  float outD = max(0.0, d - 0.994);
  float tightRimGlow = exp(-outD * 22.0) * (u_isDark > 0.5 ? 0.56 : 0.42);
  float softCorona = exp(-outD * 3.8) * (u_isDark > 0.5 ? 0.16 : 0.10);
  float outerFade = 1.0 - smoothstep(1.55, 1.92, d);

  // 3. NASA SDO 304A 真实日珥喷溅与日冕火雨序列合成
  vec4 prom0 = evalRealSdoProminence(p, d, u_erupt0, u_erupt0Meta);
  vec4 prom1 = evalRealSdoProminence(p, d, u_erupt1, u_erupt1Meta);
  float eruptAlpha = clamp(prom0.a + prom1.a - prom0.a * prom1.a, 0.0, 1.0);
  vec3 eruptCol = (prom0.rgb * prom0.a + prom1.rgb * prom1.a * (1.0 - prom0.a)) / max(eruptAlpha, 1e-4);

  float rimHeat = (tightRimGlow * 0.72 + softCorona * 0.45) * outerFade;
  vec3 haloCol = solarColorRamp(rimHeat, u_isDark);

  float haloAlpha = clamp((tightRimGlow * 0.78 + softCorona) * outerFade, 0.0, 1.0);
  float totalOutAlpha = clamp(haloAlpha + eruptAlpha * (1.0 - haloAlpha * 0.35), 0.0, 1.0);
  vec3 totalOutCol = (haloCol * haloAlpha + eruptCol * eruptAlpha * (1.0 - haloAlpha * 0.35)) / max(totalOutAlpha, 1e-4);
  if (eruptAlpha > 0.01) {
    totalOutCol = mix(totalOutCol, max(totalOutCol, eruptCol), clamp(eruptAlpha * 1.1, 0.0, 1.0));
  }

  float finalAlpha = clamp(max(diskMask, totalOutAlpha), 0.0, 1.0);
  // 日面边缘内侧磁脚 (0.968 <= d <= 1.0) 柔和 Screen/Max 提亮，保持主球体圆润干净
  float rootWeight = eruptAlpha * smoothstep(0.968, 0.996, d);
  vec3 diskScreen = 1.0 - (1.0 - photosphereCol) * (1.0 - eruptCol * (rootWeight * 0.72));
  vec3 diskWithFlare = mix(photosphereCol, max(photosphereCol, diskScreen), rootWeight);
  vec3 finalCol = mix(totalOutCol, diskWithFlare, diskMask);

  gl_FragColor = vec4(finalCol * finalAlpha, finalAlpha);
}
`;

interface SolarFireRenderer {
  canvas: HTMLCanvasElement;
  render: (
    boxW: number,
    boxH: number,
    sunCenterX: number,
    sunCenterY: number,
    sunRadius: number,
    timeSec: number,
    isDark: boolean,
    slots: [EruptionSlot, EruptionSlot],
    sunSprite?: HTMLImageElement,
    promSprite?: HTMLImageElement
  ) => boolean;
  dispose: () => void;
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createSolarFireRenderer(): SolarFireRenderer | null {
  if (typeof document === "undefined") return null;
  const offscreen = document.createElement("canvas");
  const gl = offscreen.getContext("webgl", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(prog, "a_pos");
  const uSunCenter = gl.getUniformLocation(prog, "u_sunCenter");
  const uSunRadius = gl.getUniformLocation(prog, "u_sunRadius");
  const uTime = gl.getUniformLocation(prog, "u_time");
  const uIsDark = gl.getUniformLocation(prog, "u_isDark");
  const uHasSunTex = gl.getUniformLocation(prog, "u_hasSunTex");
  const uSunTex = gl.getUniformLocation(prog, "u_sunTex");
  const uHasPromTex = gl.getUniformLocation(prog, "u_hasPromTex");
  const uPromTex = gl.getUniformLocation(prog, "u_promTex");
  const uErupt0 = gl.getUniformLocation(prog, "u_erupt0");
  const uErupt0Meta = gl.getUniformLocation(prog, "u_erupt0Meta");
  const uErupt1 = gl.getUniformLocation(prog, "u_erupt1");
  const uErupt1Meta = gl.getUniformLocation(prog, "u_erupt1Meta");

  const tex = gl.createTexture();
  let texUploaded = false;
  const promTex = gl.createTexture();
  let promTexUploaded = false;

  return {
    canvas: offscreen,
    render(
      boxW,
      boxH,
      sunCenterX,
      sunCenterY,
      sunRadius,
      timeSec,
      isDark,
      slots,
      sunSprite,
      promSprite
    ) {
      if (boxW <= 0 || boxH <= 0) return false;
      if (offscreen.width !== boxW || offscreen.height !== boxH) {
        offscreen.width = boxW;
        offscreen.height = boxH;
      }

      if (!texUploaded && sunSprite && sunSprite.complete && sunSprite.naturalWidth > 0 && tex) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sunSprite);
        texUploaded = true;
      }

      if (
        !promTexUploaded &&
        promSprite &&
        promSprite.complete &&
        promSprite.naturalWidth > 0 &&
        promTex
      ) {
        gl.bindTexture(gl.TEXTURE_2D, promTex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, promSprite);
        promTexUploaded = true;
      }

      gl.viewport(0, 0, boxW, boxH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.uniform2f(uSunCenter, sunCenterX, sunCenterY);
      gl.uniform1f(uSunRadius, sunRadius);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uIsDark, isDark ? 1.0 : 0.0);
      gl.uniform1f(uHasSunTex, texUploaded ? 1.0 : 0.0);
      gl.uniform1f(uHasPromTex, promTexUploaded ? 1.0 : 0.0);

      const s0 = slots[0];
      const s1 = slots[1];
      gl.uniform4f(uErupt0, s0.angle, s0.elapsed / s0.duration, s0.reachScale, s0.span);
      gl.uniform4f(uErupt0Meta, s0.active ? 1.0 : 0.0, s0.clip, s0.mirror, 0.0);
      gl.uniform4f(uErupt1, s1.angle, s1.elapsed / s1.duration, s1.reachScale, s1.span);
      gl.uniform4f(uErupt1Meta, s1.active ? 1.0 : 0.0, s1.clip, s1.mirror, 0.0);

      if (texUploaded && tex) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uSunTex, 0);
      }

      if (promTexUploaded && promTex) {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, promTex);
        gl.uniform1i(uPromTex, 1);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    },
    dispose() {
      if (tex) gl.deleteTexture(tex);
      if (promTex) gl.deleteTexture(promTex);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function getVisibleHalfAngle(sunX: number, halfH: number, r: number): number {
  const leftAngle = Math.acos(clamp(-sunX / r, -1, 1));
  const verticalAngle = r > halfH ? Math.asin(clamp(halfH / r, 0, 1)) : Math.PI * 0.5;
  return Math.min(leftAngle, verticalAngle);
}

function spawnEruption(
  slot: EruptionSlot,
  avoidAngle?: number,
  avoidClip?: 0 | 1 | 2
): void {
  let angle = (Math.random() - 0.5) * 1.9; // 覆盖右侧太阳可见边缘 [-0.95, +0.95]
  if (avoidAngle !== undefined && Math.abs(angle - avoidAngle) < 0.56) {
    angle =
      angle > avoidAngle
        ? Math.min(0.95, angle + 0.6)
        : Math.max(-0.95, angle - 0.6);
  }
  const clips: (0 | 1 | 2)[] = [0, 1, 2];
  const candidates =
    avoidClip !== undefined ? clips.filter((c) => c !== avoidClip) : clips;
  const clip = candidates[Math.floor(Math.random() * candidates.length)];
  slot.active = true;
  slot.angle = angle;
  slot.clip = clip;
  slot.mirror = Math.random() < 0.5 ? 1 : -1;
  slot.reachScale = 0.74 + Math.random() * 0.22;
  slot.span = 0.5 + Math.random() * 0.16;
  slot.elapsed = 0;
  slot.duration = 5.8 + Math.random() * 1.6;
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

    const fireRenderer = createSolarFireRenderer();

    // 两个偶发 SDO 观测日珥槽位：首屏展示真实喷溅状态，随后间歇轮替播放不同序列
    const eruptionSlots: [EruptionSlot, EruptionSlot] = [
      {
        active: true,
        angle: -0.34,
        clip: 0,
        mirror: 1,
        reachScale: 0.88,
        span: 0.58,
        elapsed: 1.4,
        duration: 6.4,
        cooldown: 0,
      },
      {
        active: false,
        angle: 0.42,
        clip: 2,
        mirror: -1,
        reachScale: 0.82,
        span: 0.56,
        elapsed: 0,
        duration: 6.2,
        cooldown: 3.6,
      },
    ];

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

    let moonPhase = 0.6;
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
      ctx.rotate(theta);

      ctx.beginPath();
      ctx.arc(0, 0, radius + 0.5, 0, Math.PI * 2);
      ctx.clip();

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

      ctx.beginPath();
      ctx.arc(0, 0, Math.max(2, radius - 0.8), Math.PI * 0.64, Math.PI * 1.36);
      ctx.strokeStyle = `rgba(${rimColor}, ${isDark ? 0.42 : 0.34})`;
      ctx.lineWidth = Math.max(1.1, radius * 0.11);
      ctx.lineCap = "round";
      ctx.stroke();

      ctx.restore();
    };

    const drawSolarFallback = (cx: number, cy: number, sunRadius: number) => {
      const corona = ctx.createRadialGradient(cx, cy, sunRadius * 0.85, cx, cy, sunRadius * 1.35);
      corona.addColorStop(0, "rgba(249, 115, 22, 0.45)");
      corona.addColorStop(1, "rgba(234, 88, 12, 0)");
      ctx.beginPath();
      ctx.arc(cx, cy, sunRadius * 1.35, -Math.PI * 0.6, Math.PI * 0.6);
      ctx.fillStyle = corona;
      ctx.fill();

      const sunSprite = sprites.sun;
      if (sunSprite && sunSprite.complete && sunSprite.naturalWidth > 0) {
        const sunDrawR = sunRadius / 0.78;
        ctx.drawImage(sunSprite, cx - sunDrawR, cy - sunDrawR, sunDrawR * 2, sunDrawR * 2);
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, sunRadius, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
      }
    };

    const updateEruptions = (dt: number) => {
      for (let idx = 0; idx < 2; idx += 1) {
        const slot = eruptionSlots[idx];
        const other = eruptionSlots[1 - idx];
        if (slot.active) {
          slot.elapsed += dt;
          if (slot.elapsed >= slot.duration) {
            slot.active = false;
            // 主槽位短暂平静 2~3.8 秒，副槽位拉长间隔 5.5~8.5 秒，保持稀疏偶发感
            slot.cooldown = idx === 0 ? 2.0 + Math.random() * 1.8 : 5.5 + Math.random() * 3.0;
          }
        } else {
          slot.cooldown -= dt;
          if (slot.cooldown <= 0) {
            spawnEruption(slot, other.active ? other.angle : undefined, slot.clip);
          }
        }
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const promSprite = sprites["sdo-prominence-atlas"];
      const promReady = Boolean(promSprite && promSprite.complete && promSprite.naturalWidth > 0);
      if (!prefersReduced) {
        timeSec += dt;
        moonPhase -= 0.44 * dt;
        if (promReady) {
          updateEruptions(dt);
        }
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

        if (p.ringRadius) {
          const ringsSprite = sprites["saturn-rings"];
          if (ringsSprite && ringsSprite.complete && ringsSprite.naturalWidth > 0) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(spinAngles[i] * 0.55);
            ctx.globalAlpha = isDark ? 0.92 : 0.88;
            ctx.drawImage(
              ringsSprite,
              -p.ringRadius,
              -p.ringRadius,
              p.ringRadius * 2,
              p.ringRadius * 2
            );
            ctx.restore();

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

        const glow = ctx.createRadialGradient(px, py, p.size * 0.4, px, py, p.size * 1.9);
        glow.addColorStop(0, `rgba(${trailRgb}, ${isDark ? 0.26 : 0.14})`);
        glow.addColorStop(1, `rgba(${trailRgb}, 0)`);
        ctx.beginPath();
        ctx.arc(px, py, p.size * 1.9, 0, Math.PI * 2);
        ctx.fillStyle = glow;
        ctx.fill();

        const sprite = sprites[p.key];
        const isReady = Boolean(sprite && sprite.complete && sprite.naturalWidth > 0);
        const drawR = p.size / 0.94;

        if (isReady && sprite) {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(spinAngles[i]);
          ctx.globalAlpha = isDark ? 0.96 : 0.92;
          ctx.drawImage(sprite, -drawR, -drawR, drawR * 2, drawR * 2);
          ctx.restore();

          drawPlanetLighting(px, py, p.size, theta, p.rimColor, isDark);
        } else {
          ctx.beginPath();
          ctx.arc(px, py, p.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? p.darkColor : p.lightColor;
          ctx.fill();
        }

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

      // 4. 最左侧太阳（干净圆润微光日面 + 偶发纤细丝状日珥火浪）
      const boxW = Math.ceil(cx + sunRadius * 2.1);
      const boxH = Math.ceil(sunRadius * 4.2);
      const boxTop = cy - boxH * 0.5;

      if (
        fireRenderer &&
        fireRenderer.render(
          Math.max(1, Math.round(boxW * dpr)),
          Math.max(1, Math.round(boxH * dpr)),
          cx * dpr,
          Math.round(boxH * dpr) * 0.5,
          sunRadius * dpr,
          timeSec,
          isDark,
          eruptionSlots,
          sprites.sun,
          sprites["sdo-prominence-atlas"]
        )
      ) {
        ctx.drawImage(fireRenderer.canvas, 0, boxTop, boxW, boxH);
      } else {
        drawSolarFallback(cx, cy, sunRadius);
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      fireRenderer?.dispose();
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
