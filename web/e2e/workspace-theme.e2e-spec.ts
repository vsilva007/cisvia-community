import {expect, Page, test} from '@playwright/test';

async function workspace(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', login: 'admin', name: 'Test', surname: 'User', basesList: [],
      role: {type: 'Administración', permissions: [{name: 'administrator'}, {name: 'reports-home'}]}
    }}));
  });
  const place = {id: 'place-1', name: 'Terminal Mediterráneo'};
  const order = {id: 'order-1', fid: 'PE_9AK34M', date: Date.now(), dateFrom: Date.now(), dateTo: Date.now(), clients: [], status: 0};
  const charge = {id: 'charge-1', fid: 'OC_3B68L', code: 'Carga de prueba', cae: place, terminal: place, provider: place,
    status: 0, products: [], expiration: Date.now() + 86400000, optimalUseDate: 0, priority: 1};
  await page.route('http://localhost:9000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path.startsWith('/chargeOrder/assignable/')) json = [charge];
    if (path.startsWith('/order/assignable/')) json = [order];
    if (path === '/chargeOrder/charge-1') json = charge;
    if (path === '/order/order-1') json = order;
    if (path.startsWith('/status/')) json = [{id: 0, name: 'Nuevo'}];
    if (path === '/client') json = [{id: 'client-1', name: 'Distribuciones Mediterráneo', clientCode: 'C001', fid: 'CL_1234'}];
    await route.fulfill({json});
  });
  return errors;
}

async function settings(page: Page, width: number) {
  if (width < 992 && !await page.locator('body').evaluate(element => element.classList.contains('mobile-menu-open'))) await page.locator('#menu_toggle').click();
  if (!await page.locator('#sidebar-settings-panel').isVisible()) await page.locator('#settings-trigger').click();
}

for (const width of [390, 1440]) {
  test(`theme persists, menus navigate and dialogs fit at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 850});
    const errors = await workspace(page);
    await page.goto('/#/clients');
    await settings(page, width);
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#theme-toggle')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#sidebar-language option')).toHaveCount(4);
    await page.keyboard.press('Escape');
    await page.screenshot({path: `/tmp/cisvia-night-${width}.png`, fullPage: true});
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    if (width < 992) await page.locator('#menu_toggle').click();
    const trace = page.locator('#sidebar-menu a[href="#/trace"]');
    await trace.scrollIntoViewIfNeeded();
    await page.screenshot({path: `/tmp/cisvia-night-menu-${width}.png`, fullPage: true});
    await trace.click();
    await expect(page).toHaveURL(/#\/trace/);
    await expect(page.locator('body')).not.toHaveClass(/mobile-menu-open/);
    await page.goto('/#/orders');
    await page.locator('#date').click();
    await expect(page.locator('.owl-dt-dialog-container')).toBeVisible();
    await expect(page.getByRole('button', {name: 'Aceptar', exact: true})).toBeVisible();
    await page.screenshot({path: `/tmp/cisvia-night-calendar-${width}.png`, fullPage: true});
    await page.getByRole('button', {name: 'Cancelar', exact: true}).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await settings(page, width);
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(errors).toEqual([]);
  });
}

test('assignment panels retain native drag/drop and the confirmation flow', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  const errors = await workspace(page);
  await page.goto('/#/chargeOrders/bulk');
  await expect(page.locator('page-header h3')).toHaveText('Asignaciones');
  await expect(page.locator('.assignment-card-charge .entity-status-badge')).toHaveText('Nuevo');
  const source = page.locator('.assignment-card-charge');
  const target = page.locator('.assignment-card-order');
  await expect(source).toContainText('OC_3B68L');
  await expect(target).toContainText('PE_9AK34M');
  await expect(source).toHaveAttribute('draggable', 'true');
  await page.screenshot({path: '/tmp/cisvia-assignment-light.png', fullPage: true});
  await settings(page, 1440);
  await page.locator('#theme-toggle').click();
  await expect(page.locator('.x_panel').first()).toHaveCSS('background-color', 'rgb(29, 41, 54)');
  await page.screenshot({path: '/tmp/cisvia-assignment-dark.png', fullPage: true});
  await source.dragTo(target);
  await expect(page.locator('mat-dialog-container')).toBeVisible();
  await page.getByRole('button', {name: 'Descartar', exact: true}).click();
  await expect(source).toBeVisible();
  await page.setViewportSize({width: 390, height: 850});
  await page.screenshot({path: '/tmp/cisvia-assignment-mobile.png', fullPage: true});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  expect(errors).toEqual([]);
});

test('assignment filter help stays open until explicitly dismissed', async ({page}) => {
  await workspace(page);
  await page.goto('/#/chargeOrders/bulk');
  for (const heading of ['.assignment-heading-charge', '.assignment-heading-order']) {
    await page.locator(heading + ' .filter-help-trigger').click();
    const help = page.locator('.filter-help-content');
    await expect(help).toBeVisible();
    await page.waitForTimeout(750);
    await expect(help).toBeVisible();
    await help.getByText('Madrid + gasóleo', {exact: true}).click();
    await expect(help).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(help).not.toBeVisible();
  }
});
