import {expect, Page, test} from '@playwright/test';

async function workspace(page: Page) {
  const errors: string[] = [];
  page.on('console', message => { if (message.type() === 'error' && message.text().includes('TypeError')) errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'user-1', login: 'admin', name: 'Ana', surname: 'Prueba', basesList: [], role: {type: 'Administración', permissions: [{name: 'administrator'}]}}}));
  });
  const now = Date.now();
  const order = {id: 'order-1', fid: 'PE_TEST', clients: [], chargeOrders: [], status: 5, date: now, dateFrom: now, dateTo: now, created: now};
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
async function openSettings(page: Page, width: number) {
  if (width < 992) await page.locator('#menu_toggle').click();
  await page.locator('#settings-trigger').click();
}

for (const width of [390, 1440]) {
  test(`sidebar shell, settings and precise selection at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 850});
    const errors = await workspace(page);
    await page.goto('/#/chargeOrders/bulk');
    if (width < 992) await page.locator('#menu_toggle').click();
    await expect(page.locator('#sidebar-menu a.current-page')).toHaveCount(1);
    await expect(page.locator('#assignation')).toHaveClass(/current-page/);
    await expect(page.locator('#sidebar-menu a[href="#/chargeOrders"]')).not.toHaveClass(/current-page/);
    await expect(page.locator('.top_nav, .profile')).toHaveCount(0);
    const logo = page.locator('#main-navigation .nav_title');
    const before = await logo.boundingBox();
    await page.locator('#administration').click();
    await page.locator('#sidebar-menu').evaluate(element => element.scrollTop = element.scrollHeight);
    expect((await logo.boundingBox())!.y).toBe(before!.y);
    await expect(page.locator('#settings-trigger')).toBeVisible();
    await page.locator('#settings-trigger').click();
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('#sidebar-language').selectOption('fr');
    await expect(page.locator('#settings-trigger')).toContainText('Paramètres');
    await page.locator('#account-trigger').click();
    await expect(page.locator('#account-menu')).toContainText('Ana Prueba');
    await expect(page.locator('.sidebar-logout')).toBeVisible();
    await page.locator('#sidebar-language').selectOption('es');
    await page.locator('#theme-toggle').click();
    await page.screenshot({path: `/tmp/cisvia-sidebar-shell-${width}.png`, fullPage: true});
    const trace = page.locator('#sidebar-menu > .menu_section > ul > li > a[href="#/trace"]');
    await trace.click();
    await expect(page.locator('.trace-areas, .trace-brand, .trace-context, .trace-section-select')).toHaveCount(0);
    if (width >= 992) await expect(page.locator('#sidebar-menu a.current-page')).toHaveAttribute('href', '#/trace');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    expect(errors).toEqual([]);
  });

  test(`translated unbroken statuses and icon-only row actions at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 900});
    const errors = await workspace(page);
    for (const [path, status] of [['orders', 'Planificado sin orden de carga'], ['chargeOrders', 'Caducado'], ['plannings', 'Con incidencia']]) {
      await page.goto('/#/' + path);
      const badge = page.locator('app-status-badge .entity-status-badge').first();
      await expect(badge).toHaveText(status);
      await expect(badge).toHaveCSS('white-space', 'nowrap');
      expect(await badge.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
      for (const button of await page.locator('tbody tr td:last-child button').all()) {
        expect((await button.textContent())!.trim()).toBe('');
        await expect(button).toHaveAttribute('aria-label', /.+/);
      }
      await expect(page.locator('page-header .entity-actions')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(page.locator('page-header .entity-actions')).toHaveCSS('border-top-width', '0px');
    }
    await page.goto('/#/orders');
    await openSettings(page, width);
    await page.locator('#sidebar-language').selectOption('en');
    if (width < 992) await page.locator('.mobile-menu-close').click();
    await expect(page.locator('app-status-badge')).toHaveText('Planned without charge order');
    expect(errors).toEqual([]);
  });
}
