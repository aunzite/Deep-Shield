import React from "react";

type TabKey = "image" | "headline";

interface TabsProps {
  active: TabKey;
  onChange: (tab: TabKey) => void;
}

export function Tabs({ active, onChange }: TabsProps) {
  return (
    <div className="ds-card mb-8 flex gap-2 border p-1 text-sm">
      <button
        type="button"
        className={`ds-tab ${
          active === "image" ? "ds-tab-active" : "ds-tab-inactive"
        }`}
        onClick={() => onChange("image")}
      >
        Deepfake Detector
      </button>
      <button
        type="button"
        className={`ds-tab ${
          active === "headline" ? "ds-tab-active" : "ds-tab-inactive"
        }`}
        onClick={() => onChange("headline")}
      >
        Headline Scanner
      </button>
    </div>
  );
}

