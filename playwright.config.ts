import { defineConfig, devices } from '@playwright/test';

const backendUrl = process.env.E2E_BACKEND_URL ?? 'http://localhost:8080';

export default defineConfig({
  testDir: './e2e',
  workers: 1, // all tests share the backend's search pool
  timeout: 60_000,
  expect: { timeout: 15_000 },
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:9003',
    trace: 'retain-on-failure',
    permissions: ['camera', 'microphone', 'geolocation'],
    launchOptions: {
      args: [
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream',
        '--autoplay-policy=no-user-gesture-required',
      ],
    },
  },
  webServer: {
    command: 'npx next dev --turbopack -p 9003',
    url: 'http://localhost:9003/login',
    env: {
      NEXT_PUBLIC_API_BASE_URL: `${backendUrl}/api`,
      NEXT_PUBLIC_WEBSOCKET_URL: `${backendUrl}/api/core/v1/ws`,
    },
  },
});
