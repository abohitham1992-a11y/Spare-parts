/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef4fb',
          100: '#d6e4f3',
          200: '#a8c4e6',
          300: '#7aa4d9',
          400: '#4a7ab8',
          500: '#2c5a96',
          600: '#1e4a7f',
          700: '#1e3a5f',
          800: '#152a47',
          900: '#0e1d33',
        },
        accent: {
          400: '#3aa0a0',
          500: '#1d8585',
          600: '#166a6a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Tahoma', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15,29,51,0.08), 0 1px 2px rgba(15,29,51,0.06)',
        'card-hover': '0 10px 25px -5px rgba(15,29,51,0.15), 0 8px 10px -6px rgba(15,29,51,0.08)',
      },
    },
  },
  plugins: [],
};
