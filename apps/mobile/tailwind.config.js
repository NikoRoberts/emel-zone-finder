/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        "zone-green": "#10b981",
        "zone-yellow": "#fbbf24",
        "zone-red": "#ef4444",
        "zone-blue": "#3b82f6",
        "zone-resident": "#8b5cf6",
      },
    },
  },
  plugins: [],
};
