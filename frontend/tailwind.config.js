/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "SF Pro Display", "Segoe UI", "Roboto", "sans-serif"],
        display: ["-apple-system", "BlinkMacSystemFont", "SF Pro Display", "Segoe UI", "Roboto", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#FFFFFF",      // Background / Cards
          100: "#F8F6F3",     // Section Background
          200: "#E8E2D9",     // Borders
          300: "#D6C3A3",     // Soft Accent
          400: "#B89B7B",     // Medium Accent
          500: "#A67C52",     // Accent (Buttons)
          600: "#8B6540",     // Hover state for Accent
          700: "#7A7A7A",     // Text Secondary
          800: "#4A4A4A",     // Text Subdued
          900: "#1C1C1C",     // Text Primary
        },
      },
      boxShadow: {
        soft: "0 4px 20px rgba(0, 0, 0, 0.2)",
        medium: "0 10px 40px rgba(0, 0, 0, 0.3)",
        premium: "0 20px 60px rgba(0, 0, 0, 0.4)",
        "glass-inset": "inset 0 1px 0 rgba(255, 255, 255, 0.1)",
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "full": "9999px",
      },
      animation: {
        "ticker": "ticker 40s linear infinite",
        "fade-in": "fadeIn 0.6s ease-out",
        "slide-up": "slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
    },
  },
  plugins: [],
}
