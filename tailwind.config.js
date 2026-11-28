/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        flowPulse: {
          '0%, 100%': { opacity: '0.35', transform: 'translateX(0px)' },
          '50%': { opacity: '1', transform: 'translateX(3px)' },
        },
      },
      animation: {
        flowPulse: 'flowPulse 1.3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
