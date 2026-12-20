/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        noche: { DEFAULT: '#13213B', 2: '#1B2C4D', 3: '#2A3A5C' },
        menta: { DEFAULT: '#3DDC97', 700: '#0E7A55', 50: '#DDF5EA' },
        celeste: { DEFAULT: '#7FD3F7', 600: '#1C8FC7', 50: '#DDF2FC' }
      },
      // Letra mínima más grande: el público incluye gente mayor.
      fontSize: { xs: ['0.84375rem', '1.25rem'] },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Fraunces', 'Georgia', 'serif']
      }
    },
  },
  plugins: [],
};
