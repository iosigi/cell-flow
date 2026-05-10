import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        'cell-alive': '#3B82F6',
        'cell-mutating': '#F59E0B',
        'cell-dying': '#EF4444',
        'cell-dead': '#6B7280',
        'cell-multiplying': '#10B981',
        canvas: '#0F172A',
        surface: '#1E293B',
        'app-border': '#334155',
      },
      width: {
        sidebar: '280px',
      },
    },
  },
  plugins: [],
} satisfies Config
