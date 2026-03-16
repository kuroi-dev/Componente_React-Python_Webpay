/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#d6e0fd',
          300: '#b3c5fb',
          400: '#8aa3f7',
          500: '#667eea',
          600: '#5568d3',
          700: '#4553b8',
          800: '#384495',
          900: '#2f3a78',
        },
        secondary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#764ba2',
          600: '#6b4193',
          700: '#5c3780',
          800: '#4c2d6b',
          900: '#3e2558',
        },
      },
    },
  },
  plugins: [],
}
