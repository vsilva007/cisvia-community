import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e-spec.ts',
  use: {baseURL: 'http://127.0.0.1:4202', channel: 'chrome'},
  webServer: {
    command: 'npm start -- --host 127.0.0.1',
    url: 'http://127.0.0.1:4202',
    reuseExistingServer: !process.env.CI,
    timeout: 180000
  }
});
