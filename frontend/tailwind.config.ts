import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    fontFamily: {
      display: ["var(--font-lexend)", "sans-serif"],
      sans: ["var(--font-lexend)", "sans-serif"],
    },
    extend: {
      colors: {
        "primary": "#135bec",
        "primary-dark": "#0e46b9",
        "primary-hover": "#1d4ed8",
        "background-light": "#f6f6f8",
        "background-dark": "#101622",
        "surface-light": "#ffffff",
        "surface-dark": "#1a2332",
        "border-light": "#dbdfe6",
        "border-dark": "#2d3748",
        "text-main": "#111318",
        "text-main-dark": "#ffffff",
        "text-sub": "#616f89",
        "text-sub-dark": "#a0aec0",
        "text-secondary-light": "#616f89",
        "text-secondary-dark": "#94a3b8",
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        full: "9999px",
      },
    },
  },
  plugins: [],
};

export default config;
