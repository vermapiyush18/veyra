import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        void: '#050607',
        obsidian: '#0B0D10',
        graphite: '#181C21',
        bone: '#EDE8DF',
        ash: '#9BA3AC',
        mercury: {
          100: '#E8EDF2',
          200: '#D5DBE1',
          300: '#B6BFC8',
          400: '#9BA5AF',
          500: '#7E8995',
          600: '#5E6873',
        },
        ember: {
          100: '#F8E1D3',
          200: '#F0BE9F',
          300: '#E8A078',
          400: '#DD7A47',
          500: '#C4633A',
          600: '#9D4C2B',
        },
        ink: {
          950: '#050607',
          900: '#0B0D10',
          850: '#0E1114',
          800: '#181C21',
          700: '#20252B',
          600: '#293037',
        },
        chrome: {
          100: '#EDE8DF',
          200: '#DED9D0',
          300: '#C3BEB5',
          400: '#9BA3AC',
          500: '#7E8995',
        },
        electric: {
          100: '#FBEBDD',
          200: '#F3C5A8',
          300: '#E9A87F',
          400: '#DD7A47',
          500: '#C4633A',
          600: '#9D4C2B',
        },
        violet: {
          300: '#D5DBE1',
          400: '#B6BFC8',
          500: '#7E8995',
        },
        amber: { 400: '#D9A05B' },
        hearth: {
          paper: '#151110',
          deep: '#0F0C0B',
          surface: '#1D1816',
          raised: '#28211E',
          line: 'rgba(244, 235, 222, 0.11)',
          'line-strong': 'rgba(244, 235, 222, 0.22)',
          ink: '#F3EADD',
          'ink-2': '#E4D9CA',
          muted: '#B9AC9D',
          'muted-2': '#93877B',
          clay: '#D9A192',
          'clay-2': '#ECC4B8',
          'clay-ink': '#2A1614',
          ok: '#A8C7AB',
          warn: '#E4C08D',
          danger: '#EBA8A4',
        },
      },
      fontFamily: {
        display: ['var(--font-satoshi)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['var(--font-satoshi)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['var(--font-instrument-serif)', 'Georgia', 'Cambria', 'serif'],
        mono: ['var(--font-ibm-plex-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        hearth: ['var(--h-font-body)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        'hearth-display': ['var(--h-font-display)', 'Georgia', 'Cambria', 'serif'],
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
      maxWidth: { shell: '1560px', prose: '70ch', hearth: '1240px' },
      borderRadius: { xl: '2px', '2xl': '4px', '3xl': '6px', hearth: '14px', 'hearth-sm': '10px' },
      transitionTimingFunction: {
        instrument: 'cubic-bezier(0.16, 1, 0.3, 1)',
        velvet: 'cubic-bezier(0.16, 1, 0.3, 1)',
        hearth: 'cubic-bezier(0.23, 1, 0.32, 1)',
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
