/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
      colors: {
        brand: {
          50: "#ecfdf7",
          100: "#d1faec",
          500: "#10b981",
          600: "#0e8f8a",
          700: "#0e6a8f",
          800: "#0b5573",
          900: "#0b1f33",
        },
        ink: "#0b1220",
      },
      boxShadow: { soft: "0 10px 30px -12px rgba(14,106,143,.25)" },
      keyframes: {
        "fade-up": { "0%": { opacity: 0, transform: "translateY(12px)" }, "100%": { opacity: 1, transform: "none" } },
        pulse2: { "0%,100%": { transform: "scale(1)", opacity: 1 }, "50%": { transform: "scale(1.15)", opacity: 0.6 } },
      },
      animation: { "fade-up": "fade-up .5s ease-out both", pulse2: "pulse2 1.2s ease-in-out infinite" },
    },
  },
  plugins: [],
};
