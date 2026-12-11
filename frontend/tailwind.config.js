/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4ff',
          100: '#dce7ff',
          200: '#b9ceff',
          500: '#1e4b8f',
          600: '#153a73',
          700: '#13315c',
          800: '#0b2545',
          900: '#071930'
        },
        civic: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#16a34a',
          600: '#15803d',
          700: '#166534'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', '"Noto Sans Kannada"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(11, 37, 69, 0.08)',
        elevated: '0 12px 32px -4px rgba(11, 37, 69, 0.14)'
      }
    }
  },
  plugins: []
};
