import {expect, Page, test, devices} from '@playwright/test';

test.use({...devices['iPhone 12 Pro'], browserName: process.env.CISVIA_TEST_WEBKIT ? 'webkit' : 'chromium', channel: process.env.CISVIA_TEST_WEBKIT ? '' : 'chrome'});

async function workspace(page: Page) {
  const errors: string[] = [];
  page.on('console', message => { if (message.type() === 'error' && message.text().includes('TypeError')) errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'user-1', login: 'admin', name: 'Ana', surname: 'Prueba', basesList: [], role: {type: 'Administración', permissions: [{name: 'administrator'}]}}}));
  });
  const now = Date.now();
  const order = {id: 'order-1', fid: 'PE_TEST', clients: [], chargeOrders: [], status: 0, date: now, dateFrom: now, dateTo: now, created: now};
  const place = {id: 'place-1', name: 'Terminal de prueba', num: 'CAE-001'};
  const charge = {provider: place, terminal: place, cae: place, priority: 1, id: 'charge-1', fid: 'OC_TEST', code: 'Carga', products: [], status: 8, expiration: now, optimalUseDate: now, created: now};
  const planning = {id: 'planning-1', fid: 'P_TEST', user: {id: 'driver-1', name: 'Ana', surname: 'Prueba'}, order, planningTasks: [], status: 4, tsStart: now, tsEnd: now, created: now};
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path === '/orderForUser') json = [order];
    if (path === '/chargeOrderForUser') json = [charge];
    if (path === '/planningForUser') json = [planning];
    if (path.startsWith('/status/')) json = [{id: 5, name: 'planified (no C.O.)'}, {id: 8, name: 'expired'}, {id: 4, name: 'incidence'}];
    if (path === '/activity/page') json = {items: [], hasMore: false};
    return route.fulfill({json});
  });
  return errors;
}

for (const route of ['orders', 'chargeOrders', 'plannings']) {
  test(`iPhone cards fit and navigation floats: ${route}`, async ({page}) => {
    const errors = await workspace(page);
    await page.goto('/#/' + route);
    const row = page.locator('tbody tr').first();
    await expect(row).toBeVisible();
    await expect(row).toHaveCSS('display', 'grid');
    await expect(row.locator('td.entity-fid')).toBeVisible();
    const menu = page.locator('#menu_toggle');
    const top = (await menu.boundingBox())!.y;
    await row.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 240));
    await expect(menu).toBeVisible();
    expect(Math.abs((await menu.boundingBox())!.y - top)).toBeLessThan(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    for (const cell of await row.locator('td').all()) {
      const bounds = await cell.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
      expect(await cell.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
    }
    const buttons = await row.locator('td:last-child button').all();
    for (let i = 1; i < buttons.length; i++) {
      const previous = (await buttons[i-1].boundingBox())!;
      const current = (await buttons[i].boundingBox())!;
      if (Math.abs(previous.y-current.y) < 2) expect(current.x - previous.x - previous.width).toBeGreaterThanOrEqual(6);
    }
    await menu.click();
    await expect(page.locator('#main-navigation')).toBeVisible();
    await page.locator('.mobile-menu-close').click();
    await page.screenshot({path: `/tmp/cisvia-iphone-${route}.png`});
    expect(errors).toEqual([]);
  });
}

test('iPhone dialogs close from the upper right without confirming', async ({page}) => {
  const errors = await workspace(page);
  const writes: string[] = [];
  page.on('request', request => {if (request.method() === 'DELETE') writes.push(request.url());});
  await page.goto('/#/orders');
  const remove = page.locator('tbody tr').first().getByRole('button', {name: 'Eliminar', exact: true});
  await remove.click();
  const dialog = page.locator('mat-dialog-container');
  const close = dialog.getByRole('button', {name: 'Cerrar', exact: true});
  await expect(close).toBeVisible();
  const bounds = (await dialog.boundingBox())!;
  const corner = (await close.boundingBox())!;
  expect(corner.x).toBeGreaterThan(bounds.x + bounds.width / 2);
  expect(corner.y - bounds.y).toBeLessThan(20);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  await close.click();
  await expect(dialog).toHaveCount(0);
  await expect(remove).toBeFocused();
  expect(writes).toEqual([]);
  await page.locator('#date').click();
  const calendar = page.locator('owl-dialog-container');
  await expect(calendar.locator('.dialog-close-button')).toBeVisible();
  await calendar.locator('.dialog-close-button').click();
  await expect(calendar).toHaveCount(0);
  expect(errors).toEqual([]);
});
