import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#e8654f',
          dark: '#c94b37',
          light: '#f4a08f',
        },
        ink: '#1f2430',
      },
      fontFamily: {
        sans: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        card: '0 20px 45px -20px rgba(31, 36, 48, 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
