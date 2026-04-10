/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#fff9f5",
        ink: "#3d3551",
        blush: {
          50: "#fff6f5",
          100: "#fde8e6",
          200: "#f8d4d2",
          300: "#efb8b8",
          400: "#e39198",
          500: "#cf6e7d",
          600: "#b95568"
        },
        sage: {
          50: "#f4faf8",
          100: "#e1f1ec",
          200: "#c4e2d8",
          300: "#9dcab9",
          400: "#74b09a",
          500: "#548d7d",
          600: "#416f64"
        }
      },
      fontFamily: {
        body: ['"Noto Serif KR"', "serif"],
        display: ['"Marcellus"', '"Noto Serif KR"', "serif"]
      },
      boxShadow: {
        soft: "0 20px 60px rgba(132, 92, 97, 0.12)"
      },
      borderRadius: {
        "4xl": "2rem"
      },
      keyframes: {
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        pulseDot: {
          "0%, 80%, 100%": { opacity: "0.3", transform: "translateY(0)" },
          "40%": { opacity: "1", transform: "translateY(-2px)" }
        }
      },
      animation: {
        "float-in": "floatIn 500ms cubic-bezier(0.22, 1, 0.36, 1) both",
        "pulse-dot": "pulseDot 1.2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
