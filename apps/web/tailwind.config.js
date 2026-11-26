/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#0e1711',
          900: '#18251D', // Forest Black
          800: '#233429',
          700: '#324a3a'
        },
        terracotta: {
          400: '#cf7955',
          500: '#BC6039', // Terracotta Brand
          600: '#a34c28',
          700: '#83391b'
        },
        sandstone: {
          300: '#e5d9c2',
          400: '#D6C4A5', // Sandstone Accent
          500: '#ba9f74',
          600: '#9b7f54'
        },
        ivory: {
          50: '#fcfaf6',
          100: '#F5F0E6', // Warm Ivory Background
          200: '#e9e1cf'
        },
        slate: {
          700: '#46545C', // Mountain Slate
          800: '#344047'
        },
        olive: {
          600: '#697653', // Expedition Olive
          700: '#525d40'
        },
        emergency: {
          500: '#DC2626', // Pure Red for Emergency / Warnings only
          600: '#B91C1C'
        }
      },
      fontFamily: {
        display: ['Barlow Condensed', 'system-ui', 'sans-serif'],
        sans: ['Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        editorial: ['Playfair Display', 'Georgia', 'serif'],
        devanagari: ['Noto Sans Devanagari', 'sans-serif']
      }
    },
  },
  plugins: [],
}
