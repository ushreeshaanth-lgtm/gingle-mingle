/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        christmas: {
          green: '#0B3D2E',
          burgundy: '#8B0000',
          gold: '#D4AF37',
          'gold-light': '#F3E5AB',
          snow: '#FFFFFF',
          midnight: '#101B35',
          'midnight-deep': '#091022',
        },
      },
      fontFamily: {
        serif: ['"Cinzel"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Cormorant Garamond"', '"Playfair Display"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Great Vibes"', 'cursive'],
      },
      boxShadow: {
        'gold-glow': '0 0 28px rgba(212, 175, 55, 0.35)',
        'warm-glow': '0 0 45px rgba(255, 200, 100, 0.25)',
      },
    },
  },
  plugins: [],
};
