import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    // Logic-only tests per CLAUDE.md — no DOM, so no jsdom dependency.
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
})
