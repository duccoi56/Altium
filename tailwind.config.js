/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,css}'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      colors: {
        cad: {
          bg: 'var(--cad-bg)',
          panel: 'var(--cad-panel)',
          elevated: 'var(--cad-elevated)',
          border: 'var(--cad-border)',
          gold: '#eab308',
          top: '#ef4444',
          bot: '#3b82f6',
          silk: '#facc15',
          mask: '#10b981',
          keepout: '#ec4899'
        }
      }
    }
  },
  plugins: []
};
