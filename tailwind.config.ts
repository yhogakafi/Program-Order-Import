import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#1C2321',
        paper: '#F6F5F1',
        line: '#DEDAD0',
        accent: {
          DEFAULT: '#245B5B',
          light: '#3E7C7C',
          dark: '#163E3E',
        },
        gold: {
          DEFAULT: '#B8863B',
          light: '#D9A85C',
        },
        danger: '#B23A34',
      },
      fontFamily: {
        display: ['var(--font-sora)', 'sans-serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
      },
    },
  },
  plugins: [],
};

export default config;
