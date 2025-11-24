/** @type {import('tailwindcss').Config} */
export default {
  // Support multiple approaches for switching between light and dark mode.
  darkMode: [
    'variant',
    [
      '@media (prefers-color-scheme: dark) { &:not(.light *) }',
      '&:is(.dark *)',
    ],
  ],
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'sds-light': 'var(--sds-light)',
        'sds-dark': 'var(--sds-dark)',
        'sds-pink': 'var(--sds-pink)',
        'sds-blue': 'var(--sds-blue)',
        // The color from Radix theme is used.
        // @todo: Move the color to our styles.
        'sds-accent-a11': 'var(--accent-a11)',
        sui: {
          400: '#4CA2FF',
          500: '#2D82E8',
        },
        walrus: {
          dark: '#0f172a',
          card: '#1e293b',
          accent: '#38bdf8'
        }
      },
      fontFamily: {
        inter: 'var(--sds-font-inter)',
      },
      boxShadow: {
        // The color from Radix theme is used.
        // @todo: Move the color to our styles.
        toast: 'inset 0 0 0 1px var(--accent-a7)',
      },
    },
  },
  plugins: [],
}
