"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Mail } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { dispatchToast } from "./GlobalToast";

interface CopyEmailButtonProps {
  variant?: "icon" | "pill" | "link";
  className?: string;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 回退到 execCommand 兜底
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function CopyEmailButton({ variant = "icon", className = "" }: CopyEmailButtonProps) {
  const { locale } = useLocale();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    await copyToClipboard(SITE_PROFILE.email);
    setCopied(true);
    dispatchToast(
      locale === "zh"
        ? `已复制邮箱：${SITE_PROFILE.email}`
        : `Email copied: ${SITE_PROFILE.email}`
    );
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  const titleText =
    locale === "zh"
      ? `点击复制邮箱：${SITE_PROFILE.email}`
      : `Click to copy email: ${SITE_PROFILE.email}`;

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={titleText}
        className={`inline-flex cursor-pointer items-center gap-1.5 text-left transition-colors hover:text-[var(--accent)] ${className}`}
      >
        <span>{SITE_PROFILE.email}</span>
        {copied && <Check className="h-3.5 w-3.5 text-emerald-500" />}
      </button>
    );
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={titleText}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--card-border)] bg-[var(--background)]/75 px-4 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)] ${className}`}
      >
        {copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Mail className="h-3.5 w-3.5 text-[var(--accent)]" />
        )}
        <span>{SITE_PROFILE.email}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={titleText}
      title={titleText}
      className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--card-border)] bg-[var(--card)]/90 text-[var(--muted)] transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/50 hover:text-[var(--accent)] ${className}`}
    >
      {copied ? (
        <Check className="h-5 w-5 text-emerald-500" />
      ) : (
        <Mail className="h-5 w-5" />
      )}
    </button>
  );
}
