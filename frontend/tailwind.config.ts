import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx,js}'],
  corePlugins: { preflight: false },
  theme: {
    extend: {
      colors: {
        campus: {
          background: 'var(--bg)',
          panel: 'var(--panel)',
          secondary: 'var(--panel2)',
          text: 'var(--text)',
          muted: 'var(--muted)',
          line: 'var(--line)',
          primary: 'var(--primary)',
          blue: 'var(--blue)',
          mint: 'var(--mint)',
          pixel: 'var(--pixel)',
          cream: 'var(--cream)',
        },
      },
      fontFamily: {
        campus: ['var(--font)'],
        display: ['var(--display)'],
      },
      transitionTimingFunction: { campus: 'var(--ease)' },
    },
  },
  plugins: [],
} satisfies Config;
