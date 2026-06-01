/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fef3f2',
          100: '#ffe4e1',
          200: '#ffcdc8',
          300: '#ffaaa2',
          400: '#fd7a6d',
          500: '#f54e3e',
          600: '#e23321',
          700: '#be2517',
          800: '#9d2217',
          900: '#82231a',
        },
        warm: {
          50: '#fffbeb',
          100: '#fff5d6',
          200: '#ffe9ab',
          300: '#ffd875',
          400: '#ffc34d',
          500: '#ffa726',
          600: '#f08c1c',
          700: '#cc6a13',
          800: '#a65318',
          900: '#874517',
        },
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans SC"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
