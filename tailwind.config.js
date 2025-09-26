/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#D2691E',    // Chocolate - couleur principale
        secondary: '#8B4513',   // Saddle Brown - couleur secondaire
        accent: '#CD853F',      // Peru - couleur d'accent
      },
      backgroundImage: {
        'gradient-brown': 'linear-gradient(to right, #8B4513, #D2691E, #CD853F)',
        'gradient-brown-reverse': 'linear-gradient(to right, #CD853F, #D2691E, #8B4513)',
      },
      textFillColor: {
        'transparent': 'transparent',
      },
      backgroundClip: {
        'text': 'text',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      const newUtilities = {
        '.scrollbar-hide': {
          /* IE and Edge */
          '-ms-overflow-style': 'none',
          /* Firefox */
          'scrollbar-width': 'none',
          /* Safari and Chrome */
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        },
        '.snap-x': {
          'scroll-snap-type': 'x mandatory',
        },
        '.snap-start': {
          'scroll-snap-align': 'start',
        }
      }
      addUtilities(newUtilities, ['responsive'])
    }
  ]
}
