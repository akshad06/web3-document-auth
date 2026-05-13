/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        midnight: "#050816",
        panel: "rgba(11, 18, 32, 0.74)",
        cyanfire: "#22d3ee",
        volt: "#60a5fa",
        aurora: "#8b5cf6",
      },
      boxShadow: {
        glow: "0 0 36px rgba(34, 211, 238, 0.20)",
        panel: "0 22px 70px rgba(0, 0, 0, 0.34)",
      },
    },
  },
  plugins: [],
};
