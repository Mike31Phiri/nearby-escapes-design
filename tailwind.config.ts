import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/views/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // ─── Shadcn/ui CSS-variable tokens (keep for UI lib compat) ─────────
      colors: {
        border:      "var(--border)",
        input:       "var(--input)",
        ring:        "var(--ring)",
        background:  "var(--background)",
        foreground:  "var(--foreground)",
        primary: {
          DEFAULT:    "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT:    "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        destructive: {
          DEFAULT:    "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        muted: {
          DEFAULT:    "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT:    "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        popover: {
          DEFAULT:    "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        card: {
          DEFAULT:    "var(--card)",
          foreground: "var(--card-foreground)",
        },

        // ─── NEARBY ESCAPES BRAND TOKENS ─────────────────────────────────
        // Four families only: Purple · Gold · White · Black
        // Use these Tailwind classes everywhere in components.
        // Never put raw hex values in JSX.

        // PURPLE — primary brand color, the "Zambian twilight"
        purple: {
          DEFAULT: "var(--color-purple)",       // #1f1433 — all brand usage
          hover:   "var(--color-purple-hover)",  // #2A154A — links/button hover
          deep:    "var(--color-purple-deep)",   // #150d25 — dark overlays, hero bg
          muted:   "var(--color-purple-muted)",  // rgba(31,20,51,0.10) — tinted icon bg
          border:  "var(--color-purple-border)", // rgba(31,20,51,0.20) — bordered containers
        },

        // GOLD — signature accent, ratings, icons, highlights
        gold: {
          DEFAULT: "#f2ba0d",                    // #f2ba0d — bright fill, stars, active accents (hex enables opacity modifiers)
          hover:   "#d9a306",                    // #d9a306 — hover fill
          muted:   "var(--color-yellow-muted)",  // rgba(242,186,13,0.15) — soft tinted panels
          subtle:  "#fdf6dc",                    // #fdf6dc — solid light gold surface (hex enables opacity modifiers)
          border:  "var(--color-yellow-border)", // rgba(242,186,13,0.35) — delicate gold border
          ink:     "var(--color-yellow-ink)",    // #8f6700 — WCAG AA icon/text on light surfaces
        },

        // WHITE — backgrounds and surfaces
        white: {
          DEFAULT: "#ffffff",                    // #FFFFFF — pure white surface (hex enables Tailwind opacity modifiers)
          warm:    "var(--color-white-warm)",    // #FDFBF7 — page canvas
          soft:    "var(--color-white-soft)",    // #F9F7F2 — section panels
          bone:    "var(--color-white-bone)",    // #F0EAE0 — image placeholders
        },        // BLACK — text and high-contrast elements
        black: {
          DEFAULT: "var(--color-black)",       // neutral-900 — headings, max contrast
          soft:    "var(--color-black-soft)",  // neutral-800 — body copy / secondary
          subtle:  "var(--color-black-subtle)", // neutral-700 — faint / quiet text
          muted:   "var(--color-black-muted)",  // neutral-600 — supporting/muted text
          faint:   "var(--color-black-faint)",  // neutral-500 — captions, placeholders
        },

        // ─── NEW HOME DESIGN TOKENS (scoped, non-breaking) ─────────────
        "ne-primary":           "var(--ne-primary)",
        "ne-on-primary":        "var(--ne-on-primary)",
        "ne-primary-container": "var(--ne-primary-container)",
        "purple-tint":          "var(--ne-purple-tint)",
        "on-purple-tint":       "var(--ne-on-purple-tint)",
        "purple-subtle":        "var(--ne-purple-subtle)",
        "on-purple-subtle":     "var(--ne-on-purple-subtle)",
        surface:                "var(--ne-surface)",
        "surface-low":          "var(--ne-surface-low)",
        "surface-container":    "var(--ne-surface-container)",
        "surface-container-high": "var(--ne-surface-container-high)",
        "on-surface":           "var(--ne-on-surface)",
        "on-surface-variant":   "var(--ne-on-surface-variant)",
        outline:                "var(--ne-outline)",
        "outline-variant":      "var(--ne-outline-variant)",
      },

      borderRadius: {
        lg:  "var(--radius)",
        md:  "calc(var(--radius) - 2px)",
        sm:  "calc(var(--radius) - 4px)",
        xl2: "1rem", // 16 px — consistent card/panel radius
      },

      fontFamily: {
        sans:       ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
        display:    ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
        script:     ["var(--font-script)",  "cursive"],
        poppins:    ["var(--font-poppins)", "sans-serif"],
        instrument: ["var(--font-instrument-sans)", "system-ui", "sans-serif"],
        "logo-italic": ["var(--font-instrument-serif)", "Georgia", "serif"],
      },

      fontSize: {
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-0.025em", fontWeight: "700" }],
        "display-lg-mobile": ["30px", { lineHeight: "36px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "headline-lg": ["30px", { lineHeight: "36px", letterSpacing: "-0.02em", fontWeight: "700" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "-0.015em", fontWeight: "600" }],
        "title-lg": ["20px", { lineHeight: "26px", letterSpacing: "-0.01em", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "500" }],
        "label-md": ["13px", { lineHeight: "18px", letterSpacing: "0px", fontWeight: "500" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.01em", fontWeight: "500" }],
      },

      boxShadow: {
        card:           "var(--shadow-card-sm)",
        "card-hover":   "var(--shadow-card)",
        "card-lg":      "var(--shadow-card)",
        "card-lg-hover":"var(--shadow-card-hover)",
        panel:          "0 1px 3px rgba(31, 20, 51, 0.06)",
        floating:       "var(--shadow-floating)",
      },
    },
  },
  plugins: [],
};

export default config;
