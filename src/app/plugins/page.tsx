import React, { Suspense } from "react";
import type { Metadata } from "next";
import { PluginSuitePlayground } from "@/components/PluginSuitePlayground";

export const metadata: Metadata = {
  title: "Antigravity Plugin Suite Workbench — Leo Luxy",
  description:
    "Interactive client-side workbench for six Google Antigravity 2.0 Auxiliary Pane plugins: Mission Control, Paper Arena, Colab Studio, Flow Studio, Quota Monitor, and Better Sidebar.",
};

export default function PluginsPage() {
  return (
    <div className="pointer-events-auto">
      <Suspense
        fallback={
          <div className="pointer-events-auto mx-auto max-w-[1360px] px-4 py-12 text-center text-sm text-[var(--muted)]">
            Loading Antigravity Plugin Suite Workbench...
          </div>
        }
      >
        <PluginSuitePlayground />
      </Suspense>
    </div>
  );
}
