"use client";

import React, { useState } from "react";
import axios from "axios";
import { Loader } from "./Loader";

interface HeadlineAnalysisResponse {
  manipulation_score: number;
  risk_level: "Low" | "Medium" | "High";
  flagged_phrases: string[];
  summary: string;
}

const API_BASE_URL = "http://localhost:8000";

const WATCHLIST = [
  "BREAKING",
  "SHOCKING",
  "SECRET",
  "EXPOSED",
  "YOU WON’T BELIEVE",
  "YOU WONT BELIEVE",
  "YOU WON'T BELIEVE",
];

function getRiskBadgeClass(level: "Low" | "Medium" | "High") {
  if (level === "High") return "ds-badge ds-badge-high";
  if (level === "Medium") return "ds-badge ds-badge-medium";
  return "ds-badge ds-badge-low";
}

export function HeadlineAnalyzer() {
  const [headline, setHeadline] = useState("");
  const [result, setResult] = useState<HeadlineAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    const trimmed = headline.trim();
    if (!trimmed) {
      setError("Please paste a headline to analyze.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await axios.post<HeadlineAnalysisResponse>(
        `${API_BASE_URL}/analyze-headline`,
        { headline: trimmed },
      );
      setResult(response.data);
    } catch (err: any) {
      const message =
        err.response?.data?.detail ??
        "Failed to analyze headline. Please ensure the backend is running.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const manipulationPercent = result
    ? (result.manipulation_score * 100).toFixed(1)
    : "0.0";

  const highlightedHeadline = () => {
    if (!headline) return null;

    let remaining = headline;
    const segments: React.ReactNode[] = [];

    while (remaining.length > 0) {
      let nextIndex = -1;
      let matched = "";
      for (const kw of WATCHLIST) {
        const idx = remaining.toUpperCase().indexOf(kw);
        if (idx !== -1 && (nextIndex === -1 || idx < nextIndex)) {
          nextIndex = idx;
          matched = remaining.substr(idx, kw.length);
        }
      }
      if (nextIndex === -1) {
        segments.push(remaining);
        break;
      }
      if (nextIndex > 0) {
        segments.push(remaining.substring(0, nextIndex));
      }
      segments.push(
        <span
          key={`${matched}-${segments.length}`}
          className="rounded bg-rose-500/20 px-1.5 py-0.5 text-rose-200 underline decoration-rose-400/80 decoration-2"
        >
          {matched}
        </span>,
      );
      remaining = remaining.substring(nextIndex + matched.length);
    }

    return segments;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="ds-card flex flex-col gap-4 p-6">
        <h2 className="text-lg font-semibold text-slate-50">
          Headline Scanner
        </h2>
        <p className="text-xs text-slate-400">
          Paste a news or social media headline. DeepShield looks for emotional
          tone, sensationalism, and red-flag phrases commonly used in
          manipulative clickbait.
        </p>
        <div className="mt-2">
          <textarea
            rows={4}
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder="Example: BREAKING: You won't believe what scientists just discovered about AI..."
            className="w-full rounded-xl border border-slate-700 bg-slate-900/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-accent"
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-4">
          <button
            type="button"
            className="ds-btn-primary"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Analyze Headline"}
          </button>
          {result && (
            <span className={getRiskBadgeClass(result.risk_level)}>
              {result.risk_level} manipulation risk
            </span>
          )}
        </div>
        {error && (
          <p className="mt-2 text-xs text-rose-400">
            {error}
          </p>
        )}
        {loading && !error && (
          <div className="mt-3">
            <Loader label="Scanning for manipulation signals..." />
          </div>
        )}
        {result && (
          <div className="mt-4 space-y-3 text-sm">
            <p className="text-slate-200">
              <span className="font-semibold text-slate-50">
                Manipulation score:
              </span>{" "}
              <span className="text-ds-accent">
                {manipulationPercent}%
              </span>
            </p>
            <div className="rounded-xl bg-slate-900/60 p-3 text-xs leading-relaxed text-slate-300">
              {result.summary}
            </div>
            {result.flagged_phrases.length > 0 && (
              <div className="text-xs text-slate-300">
                <p className="font-semibold text-slate-100">
                  Flagged phrases:
                </p>
                <ul className="mt-1 flex flex-wrap gap-2">
                  {result.flagged_phrases.map((p) => (
                    <li
                      key={p}
                      className="rounded-full border border-rose-500/40 bg-rose-500/20 px-2.5 py-0.5 text-[11px] uppercase tracking-wide text-rose-200"
                    >
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="ds-card flex flex-col gap-4 p-6">
        <h3 className="text-sm font-semibold tracking-wide text-slate-100">
          Highlighted Headline
        </h3>
        <p className="text-xs text-slate-400">
          DeepShield highlights attention-grabbing phrases often associated with
          clickbait or manipulative framing. Use this view in workshops or
          classroom demos to discuss how language can steer reader emotions.
        </p>
        <div className="mt-2 flex-1 rounded-xl bg-slate-900/60 p-4 text-sm text-slate-100">
          {headline ? (
            <p className="leading-relaxed">{highlightedHeadline()}</p>
          ) : (
            <p className="text-xs text-slate-500">
              Paste a headline on the left to see highlighted phrases here.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

