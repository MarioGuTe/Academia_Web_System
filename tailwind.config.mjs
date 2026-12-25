/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        paper: '#E8E6DE',
        card: '#F4F1EA',
        ink: '#1A1917',
        accent: '#BF360C',
      },
      fontFamily: {
        display: ['"Passion One"', 'Impact', 'sans-serif'],
        label: ['"Courier Prime"', '"Courier New"', 'monospace'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
