/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        elinox: {
          DEFAULT: '#19a9da',
          dark: '#1189b4',
          deeper: '#0d6a8c'
        },
        green: { DEFAULT: '#27ae60' },
        red: { DEFAULT: '#e74c3c' },
        yellow: { DEFAULT: '#f39c12' },
        purple: { DEFAULT: '#8e44ad' }
      },
      fontFamily: {
        display: ['Barlow Condensed', 'sans-serif'],
        body: ['Barlow', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace']
      }
    }
  },
  plugins: []
};
