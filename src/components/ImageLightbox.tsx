"use client";

import React, { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ProjectGalleryItem } from "@/data/projects";
import { useLocale } from "@/context/LocaleContext";

interface ImageLightboxProps {
  items: ProjectGalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
}

export function ImageLightbox({
  items,
  activeIndex,
  onClose,
  onChange,
}: ImageLightboxProps) {
  const { t } = useLocale();

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") {
        onChange((activeIndex - 1 + items.length) % items.length);
      }
      if (e.key === "ArrowRight") {
        onChange((activeIndex + 1) % items.length);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeIndex, items.length, onChange, onClose]);

  if (activeIndex === null || !items[activeIndex]) return null;
  const current = items[activeIndex];

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(current.title)}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close preview"
        className="fixed top-5 right-5 z-[110] flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-slate-200 transition-colors hover:border-white/40 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((activeIndex - 1 + items.length) % items.length);
            }}
            aria-label="Previous image"
            className="fixed left-4 top-1/2 z-[110] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-slate-200 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange((activeIndex + 1) % items.length);
            }}
            aria-label="Next image"
            className="fixed right-4 top-1/2 z-[110] flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-slate-900/80 text-slate-200 transition-colors hover:border-white/40 hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}

      <div
        className="flex max-h-[90vh] max-w-5xl flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.src}
          alt={t(current.title)}
          className="max-h-[76vh] w-auto rounded-xl border border-white/15 bg-slate-900 object-contain shadow-2xl"
        />
        <div className="max-w-2xl text-center">
          <p className="text-sm font-medium text-white">
            {t(current.title)}{" "}
            <span className="ml-2 font-mono text-xs text-slate-400">
              ({activeIndex + 1} / {items.length})
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-300">{t(current.caption)}</p>
        </div>
      </div>
    </div>
  );
}
