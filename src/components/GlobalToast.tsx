"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function dispatchToast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("leo:toast", { detail: { message } }));
}

export function GlobalToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleToast = (e: Event) => {
      const custom = e as CustomEvent<{ message?: string }>;
      const msg = custom.detail?.message;
      if (!msg) return;
      setMessage(msg);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setMessage(null);
        timerRef.current = null;
      }, 2400);
    };

    window.addEventListener("leo:toast", handleToast);
    return () => {
      window.removeEventListener("leo:toast", handleToast);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-up pointer-events-none fixed top-20 left-1/2 z-[120] -translate-x-1/2 px-4"
    >
      <div className="flex items-center gap-2 rounded-full border border-emerald-500/35 bg-[var(--card)]/95 px-4 py-2 text-xs font-medium text-[var(--foreground)] shadow-lg backdrop-blur-md sm:text-sm">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
        <span className="whitespace-nowrap">{message}</span>
      </div>
    </div>
  );
}
