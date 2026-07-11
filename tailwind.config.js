/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        steel: {
          950: '#10161d',
          900: '#161f29',
          800: '#1d2a38',
          700: '#2a3d4f',
          500: '#4a6478',
          300: '#8fa5b5',
          100: '#d6e0e7'
        }
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace']
      }
    }
  },
  plugins: []
};
