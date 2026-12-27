/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        canvas: "#F6F9F7",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#172520",
          secondary: "#475952",
          muted: "#70827B",
        },
        sage: {
          50: "#F4F8F5",
          100: "#E6EFEA",
          200: "#D1E0D8",
          300: "#B2C9BD",
          400: "#85A897",
          500: "#5E8573",
        },
        brand: {
          50: "#EEF6F2",
          100: "#D8EAE1",
          200: "#B4D6C6",
          300: "#84BA9F",
          400: "#539A7A",
          500: "#2F7E5F",
          600: "#1D664B",
          700: "#16523C",
          800: "#124231",
          900: "#0D3326",
          950: "#071F17",
        },
        gold: {
          50: "#FBF7EE",
          200: "#EADAB5",
          500: "#C19436",
          700: "#8A661B",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(23, 37, 32, 0.04), 0 8px 24px -12px rgba(22, 82, 60, 0.09)",
        card: "0 1px 3px rgba(23, 37, 32, 0.04), 0 4px 12px -6px rgba(23, 37, 32, 0.06)",
        modal: "0 24px 60px -16px rgba(13, 51, 38, 0.28)",
      },
    },
  },
  plugins: [],
};
