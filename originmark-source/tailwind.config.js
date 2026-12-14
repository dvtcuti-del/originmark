/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          base: '#F6F2E9',
          raised: '#FCFAF4',
          deep: '#EDE7D9',
          shade: '#E2DACA',
        },
        ink: {
          full: '#14120F',
          soft: '#3A342C',
          muted: '#7A7164',
          faint: '#A69C8C',
        },
        verd: {
          deep: '#1C4A40',
          main: '#2E6B5E',
          light: '#4E8F80',
          mist: '#CFE0D9',
        },
        gold: {
          deep: '#7A5C31',
          main: '#B08D57',
          light: '#D2B37E',
          pale: '#EADFC6',
        },
        seal: {
          red: '#9B3B2E',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        widest2: '0.22em',
        widest3: '0.36em',
      },
      animation: {
        'seal-in': 'seal-in 0.7s cubic-bezier(0.2, 0.9, 0.25, 1.15) forwards',
        'scan': 'scan 2.6s ease-in-out infinite',
        'fade-up': 'fade-up 0.7s ease-out forwards',
        'float-slow': 'float-slow 9s ease-in-out infinite',
      },
      keyframes: {
        'seal-in': {
          '0%': { opacity: '0', transform: 'scale(1.35) rotate(-8deg)' },
          '60%': { opacity: '1', transform: 'scale(0.97) rotate(-3deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-3deg)' },
        },
        scan: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0) rotate(-1.2deg)' },
          '50%': { transform: 'translateY(-14px) rotate(-0.2deg)' },
        },
      },
    },
  },
  plugins: [],
}
