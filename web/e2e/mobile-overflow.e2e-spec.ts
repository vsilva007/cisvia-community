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
  const long = 'ReferenciaDeEntregaSinEspacios'.repeat(5);
  const client = {id: 'client-1', name: 'Suministros ' + long};
  const location = {id: 'location-1', name: 'Instalación ' + long};
  const product = {id: 'product-1', name: 'Gasóleo ' + long};
  const clients = [{id: 'client-order', client, location, products: [{id: 'product-order', product, quantity: 10000, matched: true, matchedQuantity: 5000}]}];
  const order = {id: 'order-1', fid: 'PE_TEST', clients, notes: long, terminal: location, cae: location, updated: now, chargeOrders: [], status: 0, date: now, dateFrom: now, dateTo: now, created: now};
  const place = {id: 'place-1', name: 'Terminal ' + long, num: 'CAE-001'};
  const charge = {provider: place, terminal: place, cae: place, priority: 1, id: 'charge-1', fid: 'OC_TEST', code: long, notes: long, order, updated: now, products: [{id: 'charge-product', product, quantity: 10000}], status: 8, expiration: now, optimalUseDate: now, created: now};
  const planning = {id: 'planning-1', fid: 'P_TEST', user: {id: 'driver-1', name: 'Ana', surname: 'Prueba'}, order, planningTasks: [], status: 4, tsStart: now, tsEnd: now, created: now};
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (['/orderForUser', '/orderHistoryForUser'].includes(path)) json = [order];
    if (['/chargeOrderForUser', '/chargeOrderHistoryForUser'].includes(path)) json = [charge];
    if (['/planningForUser', '/planningHistoryForUser'].includes(path)) json = [planning];
    if (path.startsWith('/status/')) json = [{id: 5, name: 'planified (no C.O.)'}, {id: 8, name: 'expired'}, {id: 4, name: 'incidence'}];
    if (path === '/planningTaskIncidences') json = [{id: 'incidence-1', fid: 'PTI_LONG_REFERENCE_12345', notes: long, created: now, planningTask: {id: 'task-1', fid: 'PT_LONG_REFERENCE_12345', planningId: 'planning-1', planningFid: 'PL_LONG_REFERENCE_12345'}}];
    if (path === '/activity/page') json = {items: [], hasMore: false};
    return route.fulfill({json});
  });
  return errors;
}


test.setTimeout(180000);
const components = {orders: 'app-order-list', chargeOrders: 'app-charge-order-list', plannings: 'app-planning-list', 'history/orders': 'app-order-history-list', 'history/chargeOrders': 'app-charge-order-history-list', 'history/plannings': 'app-planning-history-list', incidences: 'app-planning-task-incidence-list'};
const routes = ['orders', 'chargeOrders', 'plannings', 'history/orders', 'history/chargeOrders', 'history/plannings', 'incidences'];
async function expectNoInnerScroll(page: Page) {
  const overflow = await page.locator('.mat-elevation-z8, .p-datatable, .p-datatable-table-container, .p-datatable-table, tbody, tbody tr, tbody td, .cell-clamp, .cell-clients').evaluateAll(elements => elements.filter(element => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1;
  }).map(element => ({tag: element.tagName, classes: element.className, width: element.clientWidth, scroll: element.scrollWidth})));
  expect(overflow).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}
for (const width of [320, 390]) {
  test(`mobile lists and histories have no inner horizontal scroll at ${width}`, async ({page}) => {
    await page.setViewportSize({width, height: 844});
    const errors = await workspace(page);
    for (const route of routes) {
      await test.step(route, async () => {
        await page.goto('/#/' + route);
        const row = page.locator(components[route] + ' tbody tr').first();
        await expect(row).toBeVisible();
        await expect(row).toHaveCSS('display', route === 'incidences' ? 'table-row' : 'grid');
        await expectNoInnerScroll(page);
        if (route === 'incidences') {
          await expect(row.locator('.incidence-mobile-context').first()).toBeVisible();
          await expect(row.getByRole('link', {name: 'PL_LONG_REFERENCE_12345'})).toBeVisible();
          await row.getByRole('button', {name: 'Modificar', exact: true}).click();
          await expect(row.locator('textarea')).toBeVisible();
          await expectNoInnerScroll(page);
          await row.getByRole('button', {name: 'Cancelar', exact: true}).click();
        }
        if (width === 390) await page.screenshot({path: '/tmp/cisvia-fit-' + route.replace('/', '-') + '.png', fullPage: true});
      });
    }
    expect(errors).toEqual([]);
  });
}
test('desktop histories and incidences remain tables', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  const errors = await workspace(page);
  for (const route of routes.filter(route => route.startsWith('history') || route === 'incidences')) {
    await page.goto('/#/' + route);
    await expect(page.locator(components[route] + ' tbody tr').first()).toHaveCSS('display', 'table-row');
    if (route === 'incidences') {
      await expect(page.locator('thead th:visible')).toHaveCount(7);
      await expect(page.locator('.incidence-mobile-context:visible')).toHaveCount(0);
    }
  }
  expect(errors).toEqual([]);
});
