import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#05060a',
          900: '#080a10',
          850: '#0b0e16',
          800: '#10141f',
          700: '#171c2a',
          600: '#202639',
        },
        chrome: {
          100: '#f4f7fb',
          200: '#dbe3ee',
          300: '#b4c1d3',
          400: '#8494ab',
          500: '#66768e',
        },
        electric: {
          300: '#8fc4ff',
          400: '#4da3ff',
          500: '#1f7dff',
          600: '#1158d4',
        },
        violet: {
          300: '#c4b5fd',
          400: '#9b7bff',
          500: '#7650f5',
        },
        amber: { 400: '#f2a65a' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['clamp(3.25rem, 8.2vw, 8.5rem)', { lineHeight: '0.93', letterSpacing: '-0.055em' }],
        'display-lg': ['clamp(2.75rem, 6vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.045em' }],
        'display-md': ['clamp(2.1rem, 4vw, 3.6rem)', { lineHeight: '1.05', letterSpacing: '-0.035em' }],
      },
      spacing: {
        section: 'clamp(5rem, 10vw, 10rem)',
        gutter: 'clamp(1.25rem, 5vw, 5.5rem)',
      },
      maxWidth: { shell: '1440px', prose: '72ch' },
      borderRadius: { xl: '1rem', '2xl': '1.5rem', '3xl': '2rem' },
      transitionTimingFunction: {
        velvet: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-110%)' },
          '100%': { transform: 'translateX(210%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.8s cubic-bezier(0.22,1,0.36,1) both',
        shimmer: 'shimmer 3.5s ease-in-out infinite',
        float: 'float 7s ease-in-out infinite',
        'spin-slow': 'spin-slow 18s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
