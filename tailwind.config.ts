import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "rgb(var(--color-bg) / <alpha-value>)",
        "surface-100": "rgb(var(--color-surface-100) / <alpha-value>)",
        "surface-200": "rgb(var(--color-surface-200) / <alpha-value>)",
        foreground: "rgb(var(--color-foreground) / <alpha-value>)",
        "foreground-muted": "rgb(var(--color-foreground-muted) / <alpha-value>)",
        "border-subtle": "rgb(var(--color-border-subtle) / <alpha-value>)",
        "brand-600": "rgb(var(--color-brand-600) / <alpha-value>)",
        "brand-500": "rgb(var(--color-brand-500) / <alpha-value>)",
        error: "rgb(var(--color-error) / <alpha-value>)",
        "error-soft": "rgb(var(--color-error-soft) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;
