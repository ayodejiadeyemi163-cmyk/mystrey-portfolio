import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "var(--paper)",
        sheet: "var(--sheet)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        sky: "var(--sky)",
        blue: "var(--blue)",
        stage1: "var(--stage-1)",
        stage2: "var(--stage-2)",
        stage3: "var(--stage-3)",
      },
      fontFamily: {
        sans: ["var(--font-inter-tight)", "ui-sans-serif", "system-ui", "sans-serif"],
        hand: ["var(--font-caveat-brush)", "cursive"],
        anton: ["var(--font-anton)", "Impact", "sans-serif"],
        playfair: ["var(--font-playfair)", "Georgia", "serif"],
        fredoka: ["var(--font-fredoka)", "Trebuchet MS", "sans-serif"],
        grotesk: ["var(--font-space-grotesk)", "Arial", "sans-serif"],
        spacemono: ["var(--font-space-mono)", "ui-monospace", "monospace"],
        cormorant: ["var(--font-cormorant)", "Georgia", "serif"],
        dmserif: ["var(--font-dm-serif)", "Georgia", "serif"],
        archivo: ["var(--font-archivo-black)", "Arial Black", "sans-serif"],
        bebas: ["var(--font-bebas)", "Arial Narrow", "sans-serif"],
        plexmono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(.3,1.5,.5,1)",
      },
    },
  },
  plugins: [],
};

export default config;
