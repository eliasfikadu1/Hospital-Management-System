/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        hospital: {
          navy: "#073763",
          blue: "#0875E1",
          light: "#EFF7FF",
          green: "#10A88A",
        },
      },
    },
  },
  plugins: [],
};