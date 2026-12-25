/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // A phone held sideways.
      screens: { short: { raw: '(max-height: 480px)' } },
      colors: { ink: '#26201E', sun: '#FFD166', skyblue: '#8FD3F2', scarf: '#E63946' },
      // Bundled with the app, so both work offline.
      fontFamily: { display: ['"Dela Gothic One"', '"Arial Black"', 'sans-serif'], body: ['"Figtree Variable"', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
