/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest:  { DEFAULT: '#1a6b3c', light: '#2d9e5f', dark: '#0f3d22' },
        leaf:    { DEFAULT: '#4ade80', light: '#86efac', dark: '#16a34a' },
        earth:   { DEFAULT: '#92400e', light: '#d97706', dark: '#451a03' },
        carbon:  { low: '#4ade80', medium: '#facc15', high: '#f97316', 'very-high': '#ef4444' },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'sans-serif'],
        display: ['"Clash Display"', '"DM Sans"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
