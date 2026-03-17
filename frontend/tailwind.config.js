/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  prefix: "wpay-",
  theme: {
    extend: {
      colors: {
        webpay: {
          primary: "var(--wpay-primary, #E4002B)",
          secondary: "var(--wpay-secondary, #1A1A2E)",
          success: "var(--wpay-success, #10B981)",
          error: "var(--wpay-error, #EF4444)",
          bg: "var(--wpay-bg, #FFFFFF)",
          text: "var(--wpay-text, #1F2937)",
        },
      },
    },
  },
  plugins: [],
};
