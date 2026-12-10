const {createRequire} = require('node:module');
const {chromium} = createRequire(require.resolve('../web/package.json'))('playwright');

(async () => {
  const browser = await chromium.launch({channel: 'chrome', headless: true});
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 960}, locale: "es-ES"});
    const base = process.env.CISVIA_SMOKE_WEB || 'http://127.0.0.1:8080';
    await page.goto(base);
    await page.locator('#login-username').fill('check-admin');
    await page.locator('#login-password').fill(process.env.CISVIA_SMOKE_PASSWORD);
    const loggedIn = page.waitForResponse(r => r.url().endsWith('/backend/login') && r.status() === 200);
    await page.locator('button[type=submit]').click();
    await loggedIn;
    await page.waitForURL(url => !url.hash.includes('login'));
    await page.goto(base + '/#/orders/' + process.env.CISVIA_SMOKE_ORDER + '/view');
    await page.waitForFunction(() => document.querySelector('input#id')?.value === 'EJ-PED-01');
    if (process.env.CISVIA_SMOKE_SCREENSHOT) {
      await page.screenshot({path: process.env.CISVIA_SMOKE_SCREENSHOT, animations: 'disabled'});
    }
    console.log('OK: acceso web y consulta del pedido sintético.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error.message); process.exitCode = 1; });
