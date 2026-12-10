/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#262626", cream: "#fdfbf7", yellow: "#f6c945", purple: "#6c5ce7", muted: "#a7a7a7" },
      boxShadow: { soft: "0 12px 40px rgba(38,38,38,.08)" },
    },
  },
  plugins: [],
};
