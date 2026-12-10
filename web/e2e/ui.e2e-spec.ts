import {expect, test, Page} from '@playwright/test';

const baseName = 'Base de distribución con un nombre largo que debe mostrarse completo';

async function mockWorkspace(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', name: 'Test', surname: 'User', basesList: [],
      role: {permissions: [{name: 'administrator'}, {name: 'reports-home'}]}
    }}));
  });
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path === '/bases') json = [{id: 'base-1', name: baseName}, {id: 'base-2', name: 'Base norte'}];
    if (path === '/role') json = [{id: 'role-1', type: 'Operador', permissions: []}];
    if (path === '/product') json = [{id: 'product-1', name: 'Gasóleo'}];
    return route.fulfill({json});
  });
  return errors;
}

for (const width of [390, 768, 1440]) {
  test(`create forms fit a ${width}px viewport with readable text`, async ({page}) => {
    test.setTimeout(90000);
    await page.setViewportSize({width, height: 1000});
    const errors = await mockWorkspace(page);
    for (const path of ['orders', 'chargeOrders', 'plannings', 'users', 'roles', 'clients', 'locations', 'providers', 'terminals', 'caes', 'bases', 'products']) {
      await page.goto('/#/' + path + '/new');
      const component = path === 'chargeOrders' ? 'charge-order' : path === 'caes' ? 'cae' : path.slice(0, -1);
      await expect(page.locator('app-add-' + component)).toBeVisible();
      await expect(page.locator('.right_col h3')).toBeVisible();
      await expect(page.locator('.right_col input').first()).toBeAttached();
      // The first pedido step opens its inputs in a dialog; other forms render them directly.
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), {message: path}).toBe(true);
      const clipped = await page.locator('.right_col h3, .right_col label, .right_col .btn').evaluateAll(elements => elements.filter(element => {
        if (!element.checkVisibility() || !element.textContent?.trim()) return false;
        const style = getComputedStyle(element);
        return element.scrollHeight > element.clientHeight + 3 && style.overflowY === 'hidden';
      }).map(element => element.textContent));
      expect(clipped, path).toEqual([]);
    }
    expect(errors).toEqual([]);
  });

  test(`base selection shows names and moves items at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await mockWorkspace(page);
    await page.goto('/#/users/new');
    const source = page.getByRole('listbox', {name: 'Disponible', exact: true});
    const target = page.getByRole('listbox', {name: 'Seleccionado', exact: true});
    await expect(source).toContainText(baseName);
    await source.getByRole('option', {name: baseName, exact: true}).click();
    await page.getByRole('button', {name: 'Seleccionar elementos', exact: true}).click();
    await expect(target).toContainText(baseName);
    await expect(source).not.toContainText(baseName);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('mobile navigation and language menus work from the keyboard', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await mockWorkspace(page);
  await page.goto('/#/orders/new');
  const menu = page.getByRole('button', {name: 'Abrir o cerrar navegación'});
  await menu.focus();
  await menu.press('Enter');
  await expect(page.locator('#sidebar-menu')).toBeVisible();
  const administration = page.getByRole('button', {name: 'Administración', exact: true});
  await administration.focus();
  await administration.press('Enter');
  await expect(administration).toHaveAttribute('aria-expanded', 'true');
  await page.locator('#settings-trigger').click();
  await page.locator('#sidebar-language').selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByLabel('Language', {exact: true})).toBeVisible();
});
