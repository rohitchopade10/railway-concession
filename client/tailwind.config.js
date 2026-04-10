/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1F3A93",
        secondary: "#FF9933",
        success: "#28A745",
        warning: "#FFC107",
        danger: "#DC3545",
        lightBg: "#F8F9FA",
      },
    },
  },
  plugins: [],
}