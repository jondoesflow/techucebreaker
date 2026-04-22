/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        choice: {
          red: "#e21b3c",
          blue: "#1368ce",
          yellow: "#d89e00",
          green: "#26890c",
        },
      },
      fontFamily: {
        display: ['"Poppins"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
