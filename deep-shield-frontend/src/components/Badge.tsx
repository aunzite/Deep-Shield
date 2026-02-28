import React from "react";

type Level = "Low" | "Medium" | "High";

interface BadgeProps {
  level: Level;
}

const levelClassMap: Record<Level, string> = {
  Low: "ds-badge ds-badge-low",
  Medium: "ds-badge ds-badge-medium",
  High: "ds-badge ds-badge-high",
};

export function Badge({ level }: BadgeProps) {
  return (
    <span className={levelClassMap[level]}>
      <span
        className="mr-2 h-2 w-2 rounded-full"
        aria-hidden="true"
        style={{
          backgroundColor:
            level === "High" ? "#fb7185" : level === "Medium" ? "#fbbf24" : "#34d399",
        }}
      />
      {level} confidence
    </span>
  );
}

