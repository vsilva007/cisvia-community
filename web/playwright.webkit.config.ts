import {defineConfig} from '@playwright/test';
import config from './playwright.config';

export default defineConfig({
  ...config,
  testMatch: 'mobile-*.e2e-spec.ts',
  workers: 1,
  use: {
    ...config.use,
    browserName: 'webkit',
    channel: '',
    connectOptions: process.env.CISVIA_WEBKIT_ENDPOINT ? {
      wsEndpoint: process.env.CISVIA_WEBKIT_ENDPOINT,
      exposeNetwork: '<loopback>'
    } : undefined
  }
});
