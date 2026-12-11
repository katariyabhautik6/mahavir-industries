/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF4FA',
          100: '#D9E6F4',
          200: '#B5CEE9',
          300: '#84AFDB',
          400: '#4F89C6',
          500: '#2E67A8',
          600: '#1F4E87',
          700: '#163B6B',
          800: '#102D54',
          900: '#0B2242',
          950: '#07172E',
        },
        softblue: {
          50: '#F2F7FD',
          100: '#E3EFFB',
          200: '#C4DFF7',
          300: '#98C7F1',
          400: '#65A9E8',
        },
        crimson: {
          50: '#FEF2F2',
          100: '#FDE3E4',
          500: '#DC2626',
          600: '#C81E2B',
          700: '#9E1622',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 2px 8px -2px rgba(11, 34, 66, 0.06), 0 1px 3px -1px rgba(11, 34, 66, 0.04)',
        'card-hover': '0 10px 24px -6px rgba(11, 34, 66, 0.12), 0 4px 8px -2px rgba(11, 34, 66, 0.05)',
      },
    },
  },
  plugins: [],
};
