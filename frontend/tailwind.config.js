/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#4f46e5', light: '#6366f1', dark: '#4338ca' },
        success: { DEFAULT: '#059669', light: '#10b981', dark: '#047857' },
        danger: { DEFAULT: '#dc2626', light: '#ef4444', dark: '#b91c1c' },
        sidebar: { DEFAULT: '#0f172a', text: '#94a3b8', active: '#4f46e5' },
      },
    },
  },
  plugins: [],
};
