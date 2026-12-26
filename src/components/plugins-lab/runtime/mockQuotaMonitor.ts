import type { PluginRuntimeController, SidecarResponsePayload } from "./types";

function jsonRes(data: unknown, status = 200): SidecarResponsePayload {
  return {
    status,
    contentType: "application/json; charset=utf-8",
    body: JSON.stringify(data),
  };
}

function buildMonthActivity(monthParam: string) {
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth() + 1;
  const todayD = now.getDate();

  let viewY = curY;
  let viewM = curM;
  if (/^\d{4}-\d{2}$/.test(monthParam)) {
    const [y, m] = monthParam.split("-").map(Number);
    if (y >= 2025 && y <= curY && m >= 1 && m <= 12) {
      viewY = y;
      viewM = m;
    }
  }

  const pad2 = (n: number) => String(n).padStart(2, "0");
  const fmtKey = (y: number, m: number) => `${y}-${pad2(m)}`;
  const isCurrentMonth = viewY === curY && viewM === curM;
  const daysInMonth = new Date(viewY, viewM, 0).getDate();
  const firstWeekdayMon0 = (new Date(viewY, viewM - 1, 1).getDay() + 6) % 7;

  const days = [];
  let activeDays = 0;
  let maxDayTokens = 0;
  let totalMonthTokens = 0;

  for (let d = 1; d <= daysInMonth; d++) {
    const seed = (viewY * 37 + viewM * 19 + d * 13) % 100;
    const isFuture = isCurrentMonth && d > todayD;
    const level = isFuture ? 0 : seed > 82 ? 4 : seed > 60 ? 3 : seed > 38 ? 2 : seed > 20 ? 1 : 0;
    const totalTokens = isFuture ? 0 : level * 145_000 + (seed * 920);
    const steps = isFuture ? 0 : level * 6 + (seed % 5);
    if (level > 0) activeDays += 1;
    if (totalTokens > maxDayTokens) maxDayTokens = totalTokens;
    totalMonthTokens += totalTokens;
    days.push({
      day: d,
      date: `${fmtKey(viewY, viewM)}-${pad2(d)}`,
      totalTokens,
      steps,
      conversations: level > 0 ? Math.max(1, Math.floor(level * 1.4)) : 0,
      isToday: isCurrentMonth && d === todayD,
      isFuture,
      level,
    });
  }

  const prevDate = new Date(viewY, viewM - 2, 1);
  const nextDate = new Date(viewY, viewM, 1);
  const last15Days = Array.from({ length: 15 }, (_, idx) => {
    const dt = new Date(curY, curM - 1, todayD - (14 - idx));
    const s = (dt.getDate() * 17 + (dt.getMonth() + 1) * 11) % 100;
    const cacheRead = 90_000 + s * 2_400;
    const output = 18_000 + s * 420;
    const uncachedIn = 24_000 + s * 510;
    return {
      date: `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`,
      shortLabel: `${dt.getMonth() + 1}/${dt.getDate()}`,
      totalTokens: cacheRead + output + uncachedIn,
      newAndOutputTokens: uncachedIn + output,
      uncachedIn,
      cacheRead,
      cacheWrite: 0,
      output,
      steps: 8 + (s % 18),
      conversations: 1 + (s % 4),
      isToday: idx === 14,
    };
  });

  return {
    ok: true,
    last15Days,
    last15TotalTokens: last15Days.reduce((s, d) => s + d.totalTokens, 0),
    last15MaxTokens: Math.max(...last15Days.map((d) => d.totalTokens)),
    currentMonth: {
      year: viewY,
      month: viewM,
      monthKey: fmtKey(viewY, viewM),
      currentMonthKey: fmtKey(curY, curM),
      isCurrentMonth,
      canGoPrev: viewY > 2025 || viewM > 1,
      canGoNext: !isCurrentMonth,
      prevMonthKey: fmtKey(prevDate.getFullYear(), prevDate.getMonth() + 1),
      nextMonthKey: isCurrentMonth ? null : fmtKey(nextDate.getFullYear(), nextDate.getMonth() + 1),
      daysInMonth,
      firstWeekdayMon0,
      todayDay: isCurrentMonth ? todayD : null,
      activeDays,
      elapsedDays: isCurrentMonth ? todayD : daysInMonth,
      maxDayTokens,
      totalTokens: totalMonthTokens,
      levelThresholds: [50_000, 150_000, 320_000, 520_000],
      days,
    },
    fetchedAt: Date.now(),
  };
}

export function createQuotaMonitorRuntime(): PluginRuntimeController {
  return {
    handleSidecarFetch(rawUrl) {
      const parsed = new URL(rawUrl, "http://sidecar.local");
      const path = parsed.pathname;

      if (path === "/api/quota") {
        const now = Date.now();
        const reset5h = new Date(now + 3 * 3600_000 + 24 * 60_000).toISOString();
        const resetWeekly = new Date(now + 4 * 86400_000 + 6 * 3600_000).toISOString();
        return jsonRes({
          fetchedAt: now,
          account: {
            name: "Leo Luxy",
            email: "leo.researcher@gmail.com",
            planName: "Ultra",
            tierName: "Google AI Ultra",
            tierId: "ultra_tier",
            tierKind: "ultra",
          },
          summary: {
            description: "Quota is tracked across rolling 5-hour and weekly windows per model group.",
            groups: [
              {
                displayName: "Gemini 4 Neon / Hydrogen",
                description: "旗舰推理与多智能体规划主模型池",
                buckets: [
                  { bucketId: "g1-5h", displayName: "5 小时限额", window: "5h", remainingFraction: 0.78, resetTime: reset5h },
                  { bucketId: "g1-wk", displayName: "每周限额", window: "weekly", remainingFraction: 0.64, resetTime: resetWeekly },
                ],
              },
              {
                displayName: "Gemini Flash / Lite",
                description: "高速检索、浏览器代理与轻任务池",
                buckets: [
                  { bucketId: "g2-5h", displayName: "5 小时限额", window: "5h", remainingFraction: 0.94, resetTime: reset5h },
                  { bucketId: "g2-wk", displayName: "每周限额", window: "weekly", remainingFraction: 0.89, resetTime: resetWeekly },
                ],
              },
            ],
          },
          models: [
            { label: "Gemini Neon (XHigh)", model: "gemini-4-neon-xhigh", remainingFraction: 0.74, resetTime: reset5h, tagTitle: "Planning", disabled: false },
            { label: "Gemini Neon (High)", model: "gemini-4-neon-high", remainingFraction: 0.78, resetTime: reset5h, tagTitle: "Default", disabled: false },
            { label: "Gemini Hydrogen (High)", model: "gemini-hydrogen-high", remainingFraction: 0.82, resetTime: reset5h, tagTitle: "Execution", disabled: false },
            { label: "Gemini Hydrogen (Medium)", model: "gemini-hydrogen-medium", remainingFraction: 0.86, resetTime: reset5h, tagTitle: "Fast", disabled: false },
            { label: "Gemini Carbon (High)", model: "gemini-carbon-high", remainingFraction: 0.71, resetTime: resetWeekly, tagTitle: "Deep", disabled: false },
            { label: "Gemini Flash", model: "gemini-flash", remainingFraction: 0.94, resetTime: reset5h, tagTitle: "Lite", disabled: false },
          ],
        });
      }

      if (path === "/api/telemetry") {
        const now = Date.now();
        return jsonRes({
          ok: true,
          empty: false,
          contextAlert: "warn",
          modelInfo: {
            displayLabel: "Gemini Neon (XHigh)",
            selectedLabel: "Gemini Neon (XHigh)",
            activeId: "gemini-hydrogen-high",
            activeLabel: "Gemini Hydrogen (High)",
            executionLabel: "Gemini Hydrogen (High)",
            isHybrid: true,
            breakdown: [
              { label: "Gemini Neon (XHigh)", steps: 6 },
              { label: "Gemini Hydrogen (High)", steps: 14 },
              { label: "Gemini Flash", steps: 4 },
            ],
          },
          latest: {
            stepIndex: 24,
            model: "gemini-hydrogen-high",
            modelLabel: "Gemini Hydrogen (High)",
            contextWindowTokens: 512_000,
            contextWindowSource: "ls_session",
            uncachedIn: 45_800,
            cacheRead: 349_800,
            cacheWrite: 0,
            totalIn: 395_600,
            output: 2_840,
            visibleOutput: 1_920,
            contextTokens: 395_600,
            contextUsageFraction: 0.772,
            contextUsedSource: "ls_usage",
            freeTokens: 116_400,
            cacheHitFraction: 0.884,
            elapsedMs: 32_800,
            tokensPerSec: 86.6,
            timingSource: "hook",
            createdAt: new Date(now - 8_000).toISOString(),
            contextBreakdown: {
              totalUsed: 395_600,
              maxTokens: 512_000,
              categories: [
                { key: "system", label: "系统提示与技能", tokens: 38_400, pct: 7.5 },
                { key: "history", label: "历史对话与工具结果", tokens: 311_400, pct: 60.8 },
                { key: "current", label: "当前轮输入与缓存", tokens: 45_800, pct: 8.9 },
              ],
            },
          },
          session: {
            stepCount: 24,
            turnCount: 4,
            totalUncachedIn: 148_000,
            totalCacheRead: 1_120_000,
            totalCacheWrite: 0,
            totalIn: 1_268_000,
            totalOutput: 18_600,
            inputOutputRatio: 68.1,
            cacheHitFraction: 0.883,
            avgTokensPerSec: 84.2,
            timedStepCount: 20,
            hookTimedStepCount: 18,
          },
          inProgress: null,
          recentSteps: [
            { stepIndex: 22, modelLabel: "Gemini Hydrogen (High)", totalIn: 362_100, cacheRead: 318_000, output: 1_640, cacheHitFraction: 0.878, tokensPerSec: 82.4, elapsedMs: 19_900, timingSource: "hook", createdAt: new Date(now - 90_000).toISOString() },
            { stepIndex: 23, modelLabel: "Gemini Neon (XHigh)", totalIn: 381_200, cacheRead: 334_500, output: 2_120, cacheHitFraction: 0.877, tokensPerSec: 76.1, elapsedMs: 27_800, timingSource: "hook", createdAt: new Date(now - 45_000).toISOString() },
            { stepIndex: 24, modelLabel: "Gemini Hydrogen (High)", totalIn: 395_600, cacheRead: 349_800, output: 2_840, cacheHitFraction: 0.884, tokensPerSec: 86.6, elapsedMs: 32_800, timingSource: "hook", createdAt: new Date(now - 8_000).toISOString() },
          ],
          fetchedAt: now,
        });
      }

      if (path === "/api/telemetry/activity") {
        const month = parsed.searchParams.get("month") || "";
        return jsonRes(buildMonthActivity(month));
      }

      if (path === "/api/colab") {
        return jsonRes({
          ok: true,
          email: "demo.researcher@gmail.com",
          currentBalance: 184.5,
          consumptionRateHourly: 1.85,
          assignmentsCount: 1,
          eligibleGpus: ["T4", "L4", "A100"],
          eligibleTpus: ["v5e1"],
          ineligibleGpus: ["H100"],
          assignments: [
            { name: "lora-qwen-l4", accelerator: "L4", machineShape: "HIGHMEM", status: "ACTIVE" },
          ],
          fetchedAt: Date.now(),
        });
      }

      if (path === "/api/flow") {
        return jsonRes({
          ok: true,
          available: true,
          remaining: 9740,
          total: 10000,
          usedThisCycle: 260,
          resetDate: "2027-01-01",
          source: "browser_observed",
          observedAt: new Date().toISOString(),
          recentEntries: [
            { note: "Shot #1 Take 2 (Nano Banana 3 局改)", delta: 40, at: new Date(Date.now() - 15 * 60_000).toISOString() },
            { note: "Shot #2 Take 1 (旋钮微距定妆)", delta: 20, at: new Date(Date.now() - 48 * 60_000).toISOString() },
          ],
        });
      }

      return jsonRes({ error: `Unknown endpoint: ${path}` }, 404);
    },

    reset() {
      // 无可变状态
    },
  };
}
