import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: "#0B0B12",
          soft: "#12121C",
          deep: "#050508",
        },
        glass: {
          DEFAULT: "rgba(255,255,255,0.06)",
          border: "rgba(255,255,255,0.14)",
          strong: "rgba(255,255,255,0.10)",
        },
        aurora: {
          pink: "#FF6FB5",
          violet: "#8B5CF6",
          cyan: "#5EEAD4",
        },
        champagne: "#E8C99B",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-space)", "monospace"],
      },
      backgroundImage: {
        "aurora-glow":
          "radial-gradient(60% 60% at 20% 20%, rgba(255,111,181,0.35) 0%, transparent 60%), radial-gradient(50% 50% at 80% 30%, rgba(139,92,246,0.30) 0%, transparent 60%), radial-gradient(60% 60% at 50% 90%, rgba(94,234,212,0.20) 0%, transparent 60%)",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)",
        glow: "0 0 40px rgba(139,92,246,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(2%, -3%, 0) scale(1.05)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
      animation: {
        drift: "drift 18s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
