\"use client\";

import React, { useCallback, useState } from "react";
import axios from "axios";
import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Badge } from "./Badge";
import { Loader } from "./Loader";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface ImageAnalysisResponse {
  ai_probability: number;
  confidence_level: "Low" | "Medium" | "High";
  explanation: string;
}

const API_BASE_URL = "http://localhost:8000";

export function ImageAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<ImageAnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFileChange = useCallback((f: File | null) => {
    setFile(f);
    setResult(null);
    setError(null);
    if (f) {
      const url = URL.createObjectURL(f);
      setPreviewUrl(url);
    } else {
      setPreviewUrl(null);
    }
  }, []);

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    const f = event.target.files?.[0];
    if (f) {
      onFileChange(f);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const f = event.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) {
      onFileChange(f);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please upload an image to analyze.");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axios.post<ImageAnalysisResponse>(
        `${API_BASE_URL}/analyze-image`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      setResult(response.data);
    } catch (err: any) {
      const message =
        err.response?.data?.detail ??
        "Failed to analyze image. Please ensure the backend is running.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const aiProb = result?.ai_probability ?? 0;
  const chartData = {
    labels: ["AI-generated", "Human-created"],
    datasets: [
      {
        label: "Probability",
        data: [aiProb * 100, (1 - aiProb) * 100],
        backgroundColor: ["rgba(129, 140, 248, 0.8)", "rgba(148, 163, 184, 0.7)"],
        borderRadius: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          color: "#e5e7eb",
        },
      },
      title: {
        display: true,
        text: "AI vs Human Probability",
        color: "#e5e7eb",
      },
      tooltip: {
        callbacks: {
          label: (context: any) => `${context.parsed.y.toFixed(1)}%`,
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#9ca3af",
        },
        grid: {
          color: "rgba(148, 163, 184, 0.2)",
        },
      },
      y: {
        beginAtZero: true,
        max: 100,
        ticks: {
          color: "#9ca3af",
          callback: (value: number | string) => `${value}%`,
        },
        grid: {
          color: "rgba(148, 163, 184, 0.2)",
        },
      },
    },
  };

  const probabilityPercentage = (aiProb * 100).toFixed(1);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="ds-card flex flex-col gap-4 p-6">
        <h2 className="text-lg font-semibold text-slate-50">
          Deepfake Detector
        </h2>
        <p className="text-xs text-slate-400">
          Upload a facial image or profile photo. DeepShield uses a vision
          transformer to estimate how likely it is to be AI-generated.
        </p>
        <div
          className="mt-2 flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/40 px-4 py-10 text-center transition hover:border-ds-accent hover:bg-slate-900/70"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Preview"
              className="mb-4 max-h-64 rounded-xl object-contain"
            />
          ) : (
            <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-slate-800/60 text-ds-accent">
              <span className="text-3xl">🛡️</span>
            </div>
          )}
          <p className="text-sm font-medium text-slate-100">
            Drag &amp; drop an image here
          </p>
          <p className="mt-1 text-xs text-slate-400">
            or click to browse your files
          </p>
          <input
            type="file"
            accept="image/*"
            className="mt-4 text-xs text-slate-400"
            onChange={handleFileInput}
          />
        </div>
        <div className="mt-4 flex items-center justify-between gap-4">
          <button
            type="button"
            className="ds-btn-primary"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Analyzing..." : "Analyze Image"}
          </button>
          {result && <Badge level={result.confidence_level} />}
        </div>
        {error && (
          <p className="mt-2 text-xs text-rose-400">
            {error}
          </p>
        )}
        {loading && !error && (
          <div className="mt-3">
            <Loader label="Running deepfake analysis..." />
          </div>
        )}
        {result && (
          <div className="mt-4 space-y-2 text-sm">
            <p className="text-slate-200">
              <span className="font-semibold text-slate-50">
                AI-generation probability:
              </span>{" "}
              <span className="text-ds-accent">{probabilityPercentage}%</span>
            </p>
            <p className="text-xs leading-relaxed text-slate-300">
              {result.explanation}
            </p>
          </div>
        )}
      </div>
      <div className="ds-card flex flex-col gap-4 p-6">
        <h3 className="text-sm font-semibold tracking-wide text-slate-100">
          Model Insight
        </h3>
        <p className="text-xs text-slate-400">
          This visualization compares the probability that DeepShield assigns to
          the image being AI-generated versus human-created. It is based on a
          general-purpose vision transformer, so treat results as an assistive
          signal rather than a ground truth verdict.
        </p>
        <div className="mt-2 flex-1 rounded-xl bg-slate-900/60 p-3">
          <Bar data={chartData} options={chartOptions} />
        </div>
      </div>
    </div>
  );
}

