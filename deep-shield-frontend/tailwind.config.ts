import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "ds-bg": "#050816",
        "ds-card": "#0f172a",
        "ds-accent": "#6366f1",
        "ds-accent-soft": "#4f46e5",
        "ds-danger": "#ef4444",
        "ds-warning": "#f59e0b",
        "ds-success": "#22c55e",
      },
      backgroundImage: {
        "ds-gradient":
          "radial-gradient(circle at top, rgba(129, 140, 248, 0.35), transparent 55%), radial-gradient(circle at bottom, rgba(56, 189, 248, 0.2), transparent 55%)",
      },
    },
  },
  plugins: [],
};

export default config;

