"use client";

import React, { useState } from "react";
import { Tabs } from "@/components/Tabs";
import { ImageAnalyzer } from "@/components/ImageAnalyzer";
import { HeadlineAnalyzer } from "@/components/HeadlineAnalyzer";

type TabKey = "image" | "headline";

export default function HomePage() {
  const [active, setActive] = useState<TabKey>("image");

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 pb-12 pt-10 md:px-8 lg:px-10">
      <header className="mb-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-slate-300 shadow shadow-indigo-900/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Hackathon prototype · Demo-ready
          </div>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-slate-50 sm:text-5xl">
            DeepShield
          </h1>
          <p className="mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            <span className="font-medium text-indigo-300">
              AI-Powered Digital Safety Toolkit
            </span>{" "}
            for classrooms, media labs, and security demos. Detect AI-generated
            imagery and scan headlines for manipulation signals in seconds.
          </p>
        </div>
        <div className="ds-card max-w-xs p-4 text-xs text-slate-300">
          <p className="font-semibold text-slate-100">
            How to use in a demo
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-4">
            <li>Upload a profile photo or generated face to compare scores.</li>
            <li>Paste a dramatic news headline to highlight buzzwords.</li>
            <li>
              Discuss why probability scores are signals, not binary truth.
            </li>
          </ul>
        </div>
      </header>

      <section>
        <Tabs active={active} onChange={setActive} />
        {active === "image" ? <ImageAnalyzer /> : <HeadlineAnalyzer />}
      </section>
    </main>
  );
}

