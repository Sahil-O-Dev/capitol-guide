import { defineConfig } from '@playwright/test'

// Keep the test server independent of any running development session.
export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:4183',
    channel: process.env.PLAYWRIGHT_CHANNEL,
  },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4183 --strictPort',
    url: 'http://127.0.0.1:4183',
  },
})
