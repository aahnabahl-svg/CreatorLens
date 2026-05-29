/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#0A0A0F',
        'bg-card': '#13131A',
        'border-card': '#2A2A35',
        lime: '#C8FF00',
        'warm-white': '#F5F0E8',
        'purple-accent': '#7C3AED',
        coral: '#FF6B6B',
        'surface-2': '#1C1C27',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
      animation: {
        'count-up': 'countUp 1.5s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'orb-float-1': 'orbFloat1 22s ease-in-out infinite',
        'orb-float-2': 'orbFloat2 28s ease-in-out infinite',
        shimmer: 'shimmer 1.8s infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'check-draw': 'checkDraw 0.4s ease-out forwards',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        orbFloat1: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(80px, -60px) scale(1.08)' },
          '66%': { transform: 'translate(-40px, 50px) scale(0.92)' },
        },
        orbFloat2: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '40%': { transform: 'translate(-90px, 70px) scale(1.05)' },
          '75%': { transform: 'translate(60px, -50px) scale(0.95)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        checkDraw: {
          '0%': { strokeDashoffset: '20' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      boxShadow: {
        'lime-glow': '0 0 30px rgba(200, 255, 0, 0.12)',
        'lime-glow-sm': '0 0 16px rgba(200, 255, 0, 0.08)',
        'card': '0 1px 3px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
};
