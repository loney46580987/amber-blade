import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111215",
        card: "#1A1C20",
        line: "#2A2D33",
        gold: { DEFAULT: "#D4A359", soft: "#E4BE84", deep: "#B9873F" },
        cream: { DEFAULT: "#F5F5F0", dim: "#A9A9A2", mute: "#6F7069" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(212,163,89,.55), 0 10px 40px -10px rgba(212,163,89,.35)",
      },
    },
  },
  plugins: [],
} satisfies Config;
