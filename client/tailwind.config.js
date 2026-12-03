export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        sand: "#F4F4F4",
        primary: "#0642DA",
        accent: "#0642DA",
        accentYellow: "#E0C301",
        accentSoft: "#e6f0ff",
        black: {
          DEFAULT: "#000",
          500: "#4F5665",
          600: "#0B132A",
        },
        white: {
          DEFAULT: "#fff",
          300: "#F8F8F8",
          500: "#fff",
        },
        orange: {
          DEFAULT: "#2563EB",
          100: "#DBEAFE",
          500: "#2563EB",
        },
      },
      fontFamily: {
        sans: [
          "Poppins",
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "sans-serif",
        ],
      },
      boxShadow: {
        glow: "0 20px 80px rgba(6, 66, 218, 0.14)",
        t: "0 -1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        blue: "0px 20px 20px -15px rgba(37,99,235,0.5)",
        "blue-md": "0px 20px 40px -15px rgba(37,99,235,0.5)",
        "orange-md": "0px 20px 40px -15px rgba(37,99,235,0.5)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(rgba(15,23,42,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,0.04) 1px, transparent 1px)",
      },
    },
  },
  plugins: [],
};
