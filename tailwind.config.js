/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF8F4',
        navy: '#0F172A',
        safe: '#16A34A',
        'safe-bg': '#DCFCE7',
        suspicious: '#D97706',
        'suspicious-bg': '#FEF3C7',
        danger: '#DC2626',
        'danger-bg': '#FEE2E2',
      },
      fontFamily: {
        sans: ['"Noto Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
