import {expect, test} from '@playwright/test';

test('administration tables share the operational appearance and retain selection', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'admin', name: 'Ana', surname: 'Prueba', basesList: [], role: {permissions: [{name: 'administrator'}]}}}));
  });
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const role = {id: 'role-1', fid: 'RO_0123456789', type: 'Administración', permissions: []};
  const item = {id: 'item-1', fid: 'BA_0123456789', name: 'Centro de distribución', surname: 'Prueba', latitude: 41.4, longitude: 2.1, address: 'Calle principal 24', num: 'ES00001234', clientCode: 'C001', providerCode: 'P001', login: 'ana.prueba', loginCount: 3, lastLogin: Date.now(), active: true, role, basesList: [], terminals: [], created: Date.now(), updated: Date.now()};
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    const json = path === '/role' ? [role] : ['/bases', '/user', '/userForBase', '/cae', '/terminal', '/provider', '/product', '/client', '/clientForUser', '/location', '/locationForUser'].includes(path) ? [item] : [];
    return route.fulfill({json});
  });
  for (const path of ['bases', 'users', 'roles', 'clients', 'providers', 'terminals', 'caes', 'products', 'locations']) {
    await test.step(path, async () => {
      await page.goto('/#/' + path);
      const table = page.locator('app-' + path.slice(0, -1) + '-list .entity-admin-table');
      await expect(table).toBeVisible();
      const header = table.locator('mat-header-row, thead th').first();
      await expect(header).toHaveCSS('background-color', 'rgb(245, 249, 249)');
      const row = table.locator('mat-row, tbody tr').first();
      await expect(row).toBeVisible();
      const buttons = row.locator('.btn');
      await expect(buttons.first()).toBeVisible();
      await expect(buttons.first()).toHaveCSS('width', '34px');
      await expect(buttons.first()).toHaveCSS('border-radius', '9px');
      await row.locator('mat-checkbox input').first().check();
      await expect(row.locator('mat-checkbox input').first()).toBeChecked();
      await page.screenshot({path: '/tmp/cisvia-admin-' + path + '.png', fullPage: true});
    });
  }
  expect(errors).toEqual([]);
});
