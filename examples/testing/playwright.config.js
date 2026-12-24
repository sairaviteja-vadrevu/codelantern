import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  testMatch: '*.e2e.js', // so Vitest does not pick these up
  use: { baseURL: 'http://localhost:5173' },
  // Starts your app first, and stops it afterwards
  webServer: { command: 'npm run dev', url: 'http://localhost:5173' },
})
