/** @type {import('tailwindcss').Config} */
// Shared by the 3 websites (VoltCare, Ampère Atelier, Cellia): colours, fonts, radii and shadows are
// CSS variables, so one codebase builds three different-looking sites (src/site/themes.css).
// VoltCare – "daylight showroom" identity
//   page    #F6F8FC  (token `night` = page background)
//   surface #FFFFFF  cards
//   fog     #EEF2F8  subtle fills, inputs
//   ink     #0F1729  text (opacity utilities give the greys)
//   blue    #2F5BFF  actions (brand-600)
//   sky     #0EA5E9  energy accents (`charge`)
//   amber   #F59E0B  weak cells / warnings (`volt`)
//   green   #10B981  healthy (`cell`)   red #EF4444 (`alert`)
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // Every website (src/site/) sets these CSS variables in src/site/themes.css.
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "rgb(var(--brand-50) / <alpha-value>)",
          100: "rgb(var(--brand-100) / <alpha-value>)",
          500: "rgb(var(--brand-500) / <alpha-value>)",
          600: "rgb(var(--brand-600) / <alpha-value>)",
          700: "rgb(var(--brand-700) / <alpha-value>)",
          800: "rgb(var(--brand-800) / <alpha-value>)",
          900: "rgb(var(--brand-900) / <alpha-value>)",
        },
        ink: "rgb(var(--ink) / <alpha-value>)",
        fog: "rgb(var(--fog) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        night: "rgb(var(--night) / <alpha-value>)",
        charge: "rgb(var(--charge) / <alpha-value>)",
        volt: "rgb(var(--volt) / <alpha-value>)",
        cell: "rgb(var(--cell) / <alpha-value>)",
        alert: "rgb(var(--alert) / <alpha-value>)",
      },
      borderRadius: { panel: "var(--radius-panel)" },
      boxShadow: {
        soft: "var(--shadow-soft)",
        lift: "var(--shadow-lift)",
        glow: "var(--shadow-glow)",
      },
      keyframes: {
        "fade-up": { "0%": { opacity: 0, transform: "translateY(10px)" }, "100%": { opacity: 1, transform: "none" } },
        pulse2: { "0%,100%": { opacity: 1 }, "50%": { opacity: 0.35 } },
        marquee: { "0%": { transform: "translateX(0)" }, "100%": { transform: "translateX(-50%)" } },
        spin3: { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        "fade-up": "fade-up .45s cubic-bezier(.2,.7,.2,1) both",
        pulse2: "pulse2 1.4s ease-in-out infinite",
        marquee: "marquee 38s linear infinite",
        spin3: "spin3 6s linear infinite",
      },
    },
  },
  plugins: [],
};
