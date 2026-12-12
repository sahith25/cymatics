/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#090a0f',
        glassBg: 'rgba(15, 18, 28, 0.75)',
        glassBorder: 'rgba(255, 255, 255, 0.12)',
        gold: {
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        cyber: {
          cyan: '#00f3ff',
          violet: '#9d00ff',
          pink: '#ff007f',
        }
      },
      backdropBlur: {
        xs: '2px',
        glass: '16px',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glowCyan: '0 0 20px rgba(0, 243, 255, 0.4)',
        glowGold: '0 0 20px rgba(245, 158, 11, 0.4)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
}
