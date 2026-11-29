"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Mail } from "lucide-react";
import { SITE_PROFILE } from "@/data/site";
import { useLocale } from "@/context/LocaleContext";
import { dispatchToast } from "./GlobalToast";
import { WeChatIcon } from "./SocialIcons";

export type ContactCopyKind = "email" | "wechat";

interface CopyContactButtonProps {
  kind?: ContactCopyKind;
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

export function CopyContactButton({
  kind = "email",
  variant = "icon",
  className = "",
}: CopyContactButtonProps) {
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

  const value = kind === "wechat" ? SITE_PROFILE.wechat : SITE_PROFILE.email;

  const toastMsg =
    kind === "wechat"
      ? locale === "zh"
        ? `已复制微信号：${value}`
        : `WeChat ID copied: ${value}`
      : locale === "zh"
        ? `已复制邮箱：${value}`
        : `Email copied: ${value}`;

  const titleText =
    kind === "wechat"
      ? locale === "zh"
        ? `点击复制微信号：${value}`
        : `Click to copy WeChat ID: ${value}`
      : locale === "zh"
        ? `点击复制邮箱：${value}`
        : `Click to copy email: ${value}`;

  const displayLabel =
    kind === "wechat"
      ? locale === "zh"
        ? `微信: ${value}`
        : `WeChat: ${value}`
      : value;

  const handleCopy = async () => {
    await copyToClipboard(value);
    setCopied(true);
    dispatchToast(toastMsg);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
      timerRef.current = null;
    }, 2000);
  };

  const renderIcon = (sizeClass: string, defaultColorClass = "") => {
    if (copied) {
      return <Check className={`${sizeClass} shrink-0 text-emerald-500`} />;
    }
    if (kind === "wechat") {
      return <WeChatIcon className={`${sizeClass} shrink-0 ${defaultColorClass}`} />;
    }
    return <Mail className={`${sizeClass} shrink-0 ${defaultColorClass}`} />;
  };

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={handleCopy}
        title={titleText}
        className={`inline-flex cursor-pointer items-center gap-2 text-left transition-colors hover:text-[var(--accent)] ${className}`}
      >
        {renderIcon("h-3.5 w-3.5")}
        <span>{displayLabel}</span>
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
        {renderIcon("h-3.5 w-3.5", "text-[var(--accent)]")}
        <span>{displayLabel}</span>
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
      {renderIcon("h-5 w-5")}
    </button>
  );
}

export function CopyEmailButton(props: Omit<CopyContactButtonProps, "kind">) {
  return <CopyContactButton kind="email" {...props} />;
}
