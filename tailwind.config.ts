import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { 950: "#08172b", 900: "#0b1f3a", 800: "#12294a", 700: "#1b3a63" },
        brand: { DEFAULT: "#0d9488", dark: "#0f766e", soft: "#ccfbf1" },
        border: "#e2e8f0", muted: "#64748b", surface: "#f4f6f9",
      },
      fontFamily: { sans: ["var(--font-cairo)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
