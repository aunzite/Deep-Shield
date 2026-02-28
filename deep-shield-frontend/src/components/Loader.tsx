import React from "react";

interface LoaderProps {
  label?: string;
}

export function Loader({ label }: LoaderProps) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-300">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ds-accent border-t-transparent" />
      <span>{label ?? "Analyzing..."}</span>
    </div>
  );
}

