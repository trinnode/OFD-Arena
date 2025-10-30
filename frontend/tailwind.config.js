/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316", // Main orange
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        neon: {
          orange: "#ff6b35",
          purple: "#a855f7",
          blue: "#3b82f6",
          green: "#4ade80",
          pink: "#ec4899",
          cyan: "#06b6d4",
        },
        dark: {
          50: "#2a2a3e",
          100: "#1e1e2e",
          200: "#16161e",
          300: "#11111b",
          400: "#0a0a0f",
          500: "#050508",
        },
        gaming: {
          bg: "#0a0a0f",
          card: "#16161e",
          border: "#2a2a3e",
          text: "#e0e0e0",
        },
      },
      fontFamily: {
        game: ['"Press Start 2P"', "cursive"],
        sans: ['"Inter"', "sans-serif"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "pulse-fast": "pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-slow": "bounce 2s infinite",
        "bounce-fast": "bounce 0.5s infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "slide-in-right": "slideInRight 0.3s ease-out",
        "slide-in-bottom": "slideInBottom 0.5s ease-out",
        "fade-in": "fadeIn 0.3s ease-out",
        "fade-in-slow": "fadeIn 0.8s ease-out",
        "spin-slow": "spin 3s linear infinite",
        glow: "glow 2s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        "neon-flicker": "neonFlicker 3s ease-in-out infinite",
        "gradient-shift": "gradientShift 3s ease infinite",
        "scale-in": "scaleIn 0.3s ease-out",
      },
      keyframes: {
        slideIn: {
          "0%": { transform: "translateX(-100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        slideInRight: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        slideInBottom: {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        glow: {
          "0%, 100%": {
            boxShadow:
              "0 0 5px rgba(249, 115, 22, 0.5), 0 0 10px rgba(249, 115, 22, 0.3), 0 0 15px rgba(249, 115, 22, 0.2)",
          },
          "50%": {
            boxShadow:
              "0 0 10px rgba(249, 115, 22, 0.8), 0 0 20px rgba(249, 115, 22, 0.6), 0 0 30px rgba(249, 115, 22, 0.4)",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-20px)" },
        },
        neonFlicker: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.8" },
          "55%": { opacity: "1" },
          "57%": { opacity: "0.9" },
          "60%": { opacity: "1" },
        },
        gradientShift: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        scaleIn: {
          "0%": { transform: "scale(0.9)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      boxShadow: {
        "neon-orange":
          "0 0 10px rgba(249, 115, 22, 0.5), 0 0 20px rgba(249, 115, 22, 0.3)",
        "neon-purple":
          "0 0 10px rgba(168, 85, 247, 0.5), 0 0 20px rgba(168, 85, 247, 0.3)",
        "neon-blue":
          "0 0 10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3)",
        "neon-green":
          "0 0 10px rgba(74, 222, 128, 0.5), 0 0 20px rgba(74, 222, 128, 0.3)",
        "neon-glow":
          "0 0 15px rgba(249, 115, 22, 0.8), 0 0 30px rgba(249, 115, 22, 0.5), inset 0 0 15px rgba(249, 115, 22, 0.1)",
        "card-3d":
          "0 20px 60px -10px rgba(0, 0, 0, 0.8), 0 10px 20px -5px rgba(249, 115, 22, 0.3)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gaming-gradient":
          "linear-gradient(135deg, #0a0a0f 0%, #1a0f2e 50%, #0f0a1a 100%)",
        "neon-gradient":
          "linear-gradient(135deg, #ff6b35 0%, #f97316 25%, #a855f7 75%, #3b82f6 100%)",
        "card-gradient":
          "linear-gradient(135deg, rgba(17, 17, 27, 0.95) 0%, rgba(30, 30, 46, 0.9) 100%)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
