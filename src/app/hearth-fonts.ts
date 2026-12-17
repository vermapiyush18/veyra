import localFont from 'next/font/local';

// Self-hosted Hearth faces, shared by the public pages route group, auth
// screens, admin and client workspaces. / and /welcome keep the root fonts.
export const youngSerif = localFont({
  src: [{ path: './fonts/YoungSerif-Regular.woff2', weight: '400', style: 'normal' }],
  variable: '--font-young-serif',
  display: 'swap',
  fallback: ['Georgia', 'Cambria', 'serif'],
});

export const instrumentSans = localFont({
  src: [
    { path: './fonts/InstrumentSans-Variable.woff2', weight: '400 700', style: 'normal' },
    { path: './fonts/InstrumentSans-VariableItalic.woff2', weight: '400 700', style: 'italic' },
  ],
  variable: '--font-instrument-sans',
  display: 'swap',
  fallback: ['ui-sans-serif', 'system-ui', 'sans-serif'],
});

export const hearthFontVariables = `${youngSerif.variable} ${instrumentSans.variable}`;
