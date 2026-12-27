/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        editorial: {
          bg: '#F5F5F7',
          ink: '#0A0A0A',
          lavender: '#A9A8E0',
          muted: '#6E6E73',
          subtle: '#9A9AA0',
        },
      },
      fontFamily: {
        sans: ['"Figtree"', 'system-ui', 'sans-serif'],
        display: ['"Figtree"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        chevronBounce: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(6px)' },
        },
      },
      animation: {
        'chevron-bounce': 'chevronBounce 2.1s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
