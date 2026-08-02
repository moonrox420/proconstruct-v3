import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        neon: {
          DEFAULT: '#00d9ff',
          warn: '#ff6b00',
          success: '#00ff88',
        },
        base: '#0a0c10',
      },
      boxShadow: {
        neon: '0 0 20px rgba(0, 217, 255, 0.35)',
      },
      keyframes: {
        scan: {
          '0%': { top: '0%', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { top: '100%', opacity: '0' },
        },
        'gradient-flow': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
      },
      animation: {
        scan: 'scan 2.5s ease-in-out infinite',
        'gradient-flow': 'gradient-flow 4s ease infinite',
      },
    },
  },
  plugins: [animate],
};
