import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        // GE Material Design 3 system color tokens (mapped to --md-sys-color-*)
        "ge-primary": "var(--md-sys-color-primary)",
        "ge-on-primary": "var(--md-sys-color-on-primary)",
        "ge-primary-container": "var(--md-sys-color-primary-container)",
        "ge-on-primary-container": "var(--md-sys-color-on-primary-container)",
        "ge-secondary": "var(--md-sys-color-secondary)",
        "ge-on-secondary": "var(--md-sys-color-on-secondary)",
        "ge-secondary-container": "var(--md-sys-color-secondary-container)",
        "ge-on-secondary-container": "var(--md-sys-color-on-secondary-container)",
        "ge-tertiary": "var(--md-sys-color-tertiary)",
        "ge-tertiary-container": "var(--md-sys-color-tertiary-container)",
        "ge-error": "var(--md-sys-color-error)",
        "ge-on-error": "var(--md-sys-color-on-error)",
        "ge-error-container": "var(--md-sys-color-error-container)",
        "ge-warning": "var(--md-sys-color-warning)",
        "ge-on-warning": "var(--md-sys-color-on-warning)",
        "ge-warning-container": "var(--md-sys-color-warning-container)",
        "ge-on-warning-container": "var(--md-sys-color-on-warning-container)",
        "ge-success": "var(--md-sys-color-success)",
        "ge-on-success": "var(--md-sys-color-on-success)",
        "ge-success-container": "var(--md-sys-color-success-container)",
        "ge-on-success-container": "var(--md-sys-color-on-success-container)",
        "ge-background": "var(--md-sys-color-background)",
        "ge-on-background": "var(--md-sys-color-on-background)",
        "ge-surface": "var(--md-sys-color-surface)",
        "ge-on-surface": "var(--md-sys-color-on-surface)",
        "ge-surface-variant": "var(--md-sys-color-surface-variant)",
        "ge-on-surface-variant": "var(--md-sys-color-on-surface-variant)",
        "ge-surface-dim": "var(--md-sys-color-surface-dim)",
        "ge-surface-bright": "var(--md-sys-color-surface-bright)",
        "ge-surface-container-lowest": "var(--md-sys-color-surface-container-lowest)",
        "ge-surface-container-low": "var(--md-sys-color-surface-container-low)",
        "ge-surface-container": "var(--md-sys-color-surface-container)",
        "ge-surface-container-high": "var(--md-sys-color-surface-container-high)",
        "ge-surface-container-highest": "var(--md-sys-color-surface-container-highest)",
        "ge-outline": "var(--md-sys-color-outline)",
        "ge-outline-variant": "var(--md-sys-color-outline-variant)",
        "ge-inverse-surface": "var(--md-sys-color-inverse-surface)",
        "ge-inverse-on-surface": "var(--md-sys-color-inverse-on-surface)",
        "ge-inverse-primary": "var(--md-sys-color-inverse-primary)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
