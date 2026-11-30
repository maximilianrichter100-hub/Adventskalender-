/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        hand: ['"Caveat"', 'cursive'],
        script: ['"Dancing Script"', 'cursive'],
        sans: ['"Nunito"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        gold: { 300: '#ffe3a3', 400: '#ffd27a', 500: '#f5b942', 600: '#d9962a' },
        night: { 800: '#0f1a33', 900: '#081024', 950: '#040814' },
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        accent: 'rgb(var(--accent-rgb) / <alpha-value>)',
        paper: 'var(--paper)',
        page: 'var(--page)',
      },
    },
  },
  plugins: [],
}
