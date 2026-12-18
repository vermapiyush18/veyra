import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        /* VEYRA ORIGIN ENGINE palette — obsidian, graphite, emerald, icy blue,
           deep violet, muted rose and champagne. Class names are preserved so
           every existing consumer inherits the refined identity. */
        void: '#070A0A',
        obsidian: '#0A0E0F',
        graphite: '#151B1C',
        bone: '#F1ECE2',
        ash: '#9DA7A4',
        mercury: {
          100: '#EEF3F1',
          200: '#D7DFDC',
          300: '#B9C3C0',
          400: '#9AA5A2',
          500: '#7C8885',
          600: '#5D6764',
        },
        /* Primary brand scale: emerald. */
        ember: {
          100: '#D9F7EF',
          200: '#A5EDDD',
          300: '#5FD6BE',
          400: '#20B89A',
          500: '#17957E',
          600: '#116E5E',
        },
        ink: {
          950: '#070A0A',
          900: '#0A0E0F',
          850: '#101516',
          800: '#151B1C',
          700: '#1D2526',
          600: '#283234',
        },
        chrome: {
          100: '#F1ECE2',
          200: '#E2DCD1',
          300: '#C9C3B8',
          400: '#9DA7A4',
          500: '#7C8885',
        },
        /* Secondary illumination: icy blue. */
        electric: {
          100: '#EDFBFE',
          200: '#C8F2FA',
          300: '#A0E5F4',
          400: '#82DDF0',
          500: '#4FB4CC',
          600: '#318396',
        },
        violet: {
          300: '#CFC8EE',
          400: '#9B8BDF',
          500: '#6250A6',
          600: '#493C82',
        },
        rose: {
          300: '#EDCCD9',
          400: '#CE92AE',
          500: '#B96D91',
          600: '#8F4F6D',
        },
        champagne: {
          100: '#F5EFE1',
          200: '#EADFC9',
          300: '#D6C6A3',
          400: '#BCA982',
          500: '#93815D',
        },
        amber: { 400: '#D6C6A3' },
      },
      fontFamily: {
        display: ['var(--font-satoshi)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-satoshi)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-instrument-serif)', 'Georgia', 'Cambria', 'serif'],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        'display-xl': ['clamp(3.5rem, 8vw, 8rem)', { lineHeight: '0.94', letterSpacing: '-0.045em' }],
        'display-lg': ['clamp(2.75rem, 6vw, 6rem)', { lineHeight: '0.98', letterSpacing: '-0.04em' }],
        'display-md': ['clamp(2.25rem, 4vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.035em' }],
        'display-sm': ['clamp(1.875rem, 3vw, 3rem)', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
        label: ['0.6875rem', { lineHeight: '1.2', letterSpacing: '0.18em' }],
      },
      spacing: {
        section: 'clamp(5.5rem, 10vw, 11rem)',
        gutter: 'clamp(1.25rem, 4.5vw, 5rem)',
      },
      maxWidth: { shell: '1560px', prose: '70ch' },
      borderRadius: { xl: '2px', '2xl': '4px', '3xl': '6px' },
      transitionTimingFunction: {
        instrument: 'cubic-bezier(0.16, 1, 0.3, 1)',
        velvet: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      transitionDuration: {
        140: '140ms',
        180: '180ms',
        480: '480ms',
        900: '900ms',
      },
      keyframes: {
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'aperture-in': {
          from: { opacity: '0', transform: 'scale(0.97)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        'rule-draw': {
          from: { transform: 'scaleX(0)' },
          to: { transform: 'scaleX(1)' },
        },
        'veil-out': {
          '0%': { opacity: '1', visibility: 'visible' },
          '72%': { opacity: '0.92' },
          '100%': { opacity: '0', visibility: 'hidden' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.48s cubic-bezier(0.16,1,0.3,1) both',
        'aperture-in': 'aperture-in 0.9s cubic-bezier(0.16,1,0.3,1) both',
        'rule-draw': 'rule-draw 0.8s cubic-bezier(0.16,1,0.3,1) both',
        'veil-out': 'veil-out 0.36s cubic-bezier(0.16,1,0.3,1) forwards',
      },
    },
  },
  plugins: [],
};

export default config;
