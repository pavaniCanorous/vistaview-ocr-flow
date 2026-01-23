module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: '#003B32',
        subscribeBtn: '#D5F1E7',
        socialIcon: '#D1D5DB', // gray-300
        divider: '#9CA3AF',    // gray-400
        border_gradient: 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)',
        'sec-green': 'rgba(2, 110, 90, 1)',
        // Surface color: white in light mode, sec-green in dark mode
        surface: {
          DEFAULT: '#ffffff',
          dark: 'rgba(2, 110, 90, 1)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['DM Serif Display', 'serif'],
      },
      backgroundColor: {
        // Surface background that adapts to dark mode
        'surface': '#ffffff',
        'surface-dark': 'rgba(2, 110, 90, 1)',
      },
    },
  },
  plugins: [],
};