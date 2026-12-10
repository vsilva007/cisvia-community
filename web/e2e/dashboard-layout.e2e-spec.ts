import {expect, Page, test} from '@playwright/test';

const longCode = 'CLIENTE-IDENTIFICADOR-COMPLETO-1234567890';
const longName = 'Distribuciones del Mediterráneo con un nombre completo y sin truncar';
const day = (date: number) => new Date(2026, 8, date).getTime();

async function workspace(page: Page, mode: 'data' | 'empty' | 'error' = 'data') {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', login: 'admin', name: 'Test', surname: 'User', basesList: [],
      role: {permissions: [{name: 'administrator'}, {name: 'reports-home'}]}
    }}));
  });
  await page.route('http://localhost:9000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let json: unknown = [];
    if (path.endsWith('ByDay')) {
      if (mode === 'error') return route.fulfill({status: 500, json: {message: 'Unavailable'}});
      // Reproduce asynchronously arriving data and a day present only in the completed series.
      await new Promise(resolve => setTimeout(resolve, 150));
      if (mode === 'data') json = path.includes('created')
        ? [{date: day(3), count: 9}, {date: day(1), count: 4}]
        : [{date: day(2), count: 3}, {date: day(3), count: 2}];
    }
    if (path === '/dashboard/businessInsights') json = {orders: 100, chargeOrders: 100, plannings: 100, completedPlannings: 72, incidences: 4, products: [{label: 'Gasolina 95', value: 24000}], terminals: [{label: 'Terminal Norte', value: 34}], drivers: [{label: 'Ana Martínez', value: 12}]};
    if (path === '/dashboard/technicalInsights') json = {connections: 6, activeConnections: 2, recentAccesses: [{label: 'Administrador', detail: 'admin', value: day(3)}], recentTraces: [{label: 'admin', detail: 'ACTION_0', value: day(3)}]};
    if (path === '/client') json = [{id: 'client-1', fid: longCode, clientCode: longCode, name: longName, type: 'Empresa', cif: 'B12345678'}];
    await route.fulfill({json});
  });
  return errors;
}

for (const width of [390, 768, 1440]) {
  test(`dashboard charts render delayed data and remain readable at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await workspace(page);
    await page.goto('/#/home');
    await expect(page.getByText('Tasa de finalización').locator('..').getByText('72%')).toBeVisible();
    await expect(page.getByRole('heading', {name: 'Estado técnico'})).toBeVisible();
    const charts = page.locator('app-trend-chart');
    await expect(charts).toHaveCount(3);
    for (let index = 0; index < 3; index++) {
      const chart = charts.nth(index);
      await expect(chart.locator('svg')).toBeVisible();
      await expect(chart.locator('.trend-line')).toHaveCount(index === 2 ? 3 : 2);
      await expect(chart.locator('.trend-legend strong').first()).toHaveText('9');
      await chart.getByRole('slider').focus();
      await chart.getByRole('slider').press('ArrowLeft');
      await expect(chart.locator('.trend-legend strong').first()).toHaveText('0');
      await expect(chart.locator('.trend-legend strong').nth(1)).toHaveText('3');
      const textScale = await chart.locator('svg').evaluate((svg: SVGSVGElement) => svg.getBoundingClientRect().width / svg.viewBox.baseVal.width);
      expect(textScale).toBeGreaterThan(.95);
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.screenshot({path: `/tmp/cisvia-dashboard-${width}.png`, fullPage: true});
    expect(errors).toEqual([]);
  });

  test(`tables display full values and panels keep their page spacing at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await workspace(page);
    await page.goto('/#/clients');
    await expect(page.locator('td').filter({hasText: longName})).toHaveText(longName);
    await expect(page.locator('td').filter({hasText: longCode})).toHaveCount(2);
    const panel = await page.locator('.right_col .x_panel').first().boundingBox();
    expect(panel!.y).toBeGreaterThanOrEqual(width < 992 ? 66 : 24);
    const clipping = await page.locator('td').evaluateAll(cells => cells.filter(cell => {
      const style = getComputedStyle(cell);
      return style.textOverflow === 'ellipsis' || (style.overflowY === 'hidden' && cell.scrollHeight > cell.clientHeight + 2);
    }).length);
    expect(clipping).toBe(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.screenshot({path: `/tmp/cisvia-table-${width}.png`, fullPage: true});
    expect(errors).toEqual([]);
  });
}

test('sidebar keeps readable nested menus and its logo fixed while scrolling', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await workspace(page);
  await page.goto('/#/home');
  await page.locator('#administration').click();
  await expect(page.locator('#user')).toBeVisible();
  await expect(page.locator('#user')).toHaveCSS('color', 'rgb(83, 109, 116)');
  await page.locator('#user').click();
  await expect(page.getByRole('link', {name: 'Usuarios', exact: true})).toBeVisible();
  await expect(page.getByRole('link', {name: 'Usuarios', exact: true})).toHaveCSS('color', 'rgb(83, 109, 116)');
  await expect(page.locator('#administration + ul')).toHaveCSS('overflow', 'visible');
  await expect(page.locator('#user + ul')).toHaveCSS('overflow', 'visible');
  await page.screenshot({path: '/tmp/cisvia-menu-expanded.png', fullPage: true});
  const logo = page.locator('.nav_big_icon img');
  const logoTop = (await logo.boundingBox())!.y;
  await page.locator('#sidebar-menu').evaluate(element => element.scrollTop = element.scrollHeight);
  await expect(logo).toBeVisible();
  expect((await logo.boundingBox())!.y).toBe(logoTop);
  await expect(page.locator('#settings-trigger')).toBeVisible();

});

test('charts show empty and recoverable error states', async ({page}) => {
  await workspace(page, 'empty');
  await page.goto('/#/home');
  await expect(page.locator('app-trend-chart svg')).toHaveCount(0);
  await expect(page.locator('app-trend-chart').first()).toContainText('No hay datos');
  await page.unrouteAll({behavior: 'wait'});
  await workspace(page, 'error');
  await page.reload();
  await expect(page.locator('app-trend-chart [role="alert"]')).toHaveCount(3);
  await page.unrouteAll({behavior: 'wait'});
  await workspace(page);
  await page.locator('app-trend-chart').first().getByRole('button').click();
  await expect(page.locator('app-trend-chart').first().locator('svg')).toBeVisible();
});
