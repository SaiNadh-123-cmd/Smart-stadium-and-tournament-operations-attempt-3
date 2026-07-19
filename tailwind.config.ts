import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        stadium: {
          navy: "#0a0e27",
          "navy-light": "#111638",
          "navy-mid": "#1a1f4e",
          blue: "#3b82f6",
          "blue-glow": "#60a5fa",
          cyan: "#06b6d4",
          "cyan-glow": "#22d3ee",
          purple: "#8b5cf6",
          "purple-glow": "#a78bfa",
          emerald: "#10b981",
          amber: "#f59e0b",
          rose: "#f43f5e",
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
        "glass-sm": "0 4px 16px 0 rgba(31, 38, 135, 0.25)",
        "glass-lg": "0 12px 48px 0 rgba(31, 38, 135, 0.45)",
        float: "0 20px 60px -15px rgba(0, 0, 0, 0.5)",
        "float-sm": "0 10px 30px -10px rgba(0, 0, 0, 0.4)",
        "glow-sm": "0 0 20px rgba(59, 130, 246, 0.1)",
        glow: "0 0 40px rgba(59, 130, 246, 0.15)",
        "glow-cyan": "0 0 40px rgba(6, 182, 212, 0.15)",
        "glow-purple": "0 0 40px rgba(139, 92, 246, 0.15)",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "pulse-glow": "pulse-glow 3s ease-in-out infinite",
        "slide-up": "slide-up 0.5s ease-out",
        "fade-in": "fade-in 0.6s ease-out",
        "dash": "dash 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        dash: {
          to: { strokeDashoffset: "-8" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
