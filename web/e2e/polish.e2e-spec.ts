import {expect, Page, test} from '@playwright/test';

const drivers = [{id: 'driver-1', name: 'Ana', surname: 'Martínez'}, {id: 'driver-2', name: 'Luis', surname: 'García'}];
const clientCode = 'CLIENTE-IDENTIFICADOR-COMPLETO-1234567890';

async function workspace(page: Page, groups = true) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', login: 'admin', name: 'Test', surname: 'User', basesList: [],
      role: {type: 'Administración', permissions: [{name: 'administrator'}, {name: 'reports-home'}]}
    }}));
  });
  await page.route('http://localhost:9000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path === '/driver') json = drivers;
    if (path.startsWith('/constants/') && groups) json = [{name: 'Equipo completo', users: drivers}, {name: 'Equipo sur', users: [drivers[1]]}];
    if (path.startsWith('/status/')) json = [{id: 0, name: 'Nuevo'}, {id: 1, name: 'Completado'}];
    if (path === '/client') json = [{id: 'client-1', fid: clientCode, clientCode, name: 'Distribuciones del Mediterráneo', type: 'Empresa', cif: 'B12345678'}];
    if (path === '/planningForUser') {
      const start = new Date(route.request().postDataJSON().start);
      const end = new Date(start); start.setHours(8); end.setHours(10);
      json = [{id: 'planning-1', fid: 'OT-001', status: 0, user: drivers[0],
        order: {id: 'order-1', clients: []}, planningTasks: [], tsStart: +start, tsEnd: +end}];
    }
    await route.fulfill({json});
  });
  return errors;
}

for (const width of [390, 1440]) {
  test(`scheduler navigation and dropdowns work at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await workspace(page);
    await page.goto('/#/scheduler');
    const next = page.getByRole('button', {name: 'Día siguiente', exact: true});
    const previous = page.getByRole('button', {name: 'Día anterior', exact: true});
    await expect(next).toBeVisible(); await expect(previous).toBeVisible();
    await expect(next).toHaveText('Día siguiente'); await expect(previous).toHaveText('Día anterior');
    const initial = await page.locator('#calendar-date').inputValue();
    await next.click();
    await expect(page.locator('#calendar-date')).not.toHaveValue(initial);
    await previous.click();
    await expect(page.locator('#calendar-date')).toHaveValue(initial);
    await page.locator('#calendar-date').fill('2026-09-21');
    await page.locator('#calendar-date').dispatchEvent('change');
    await expect(page.locator('.calendar-tools strong')).toContainText('21');
    await page.locator('ng-select').first().click();
    const option = page.getByRole('option', {name: 'Equipo sur', exact: true});
    await expect(option).toBeVisible();
    expect(await option.evaluate(element => {
      const box = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    })).toBe(true);
    await page.screenshot({path: `/tmp/cisvia-scheduler-options-${width}.png`, fullPage: true});
    await option.click();
    await expect(page.locator('#calendar-date')).toHaveValue('2026-09-21');
    await expect(page.locator('.dispatch-grid thead')).toContainText('Luis García');
    await expect(page.locator('.dispatch-grid thead')).not.toContainText('Ana Martínez');
    await page.locator('ng-select').nth(1).click();
    await expect(page.getByRole('option', {name: 'Ana Martínez', exact: true})).toBeVisible();
    await page.getByRole('option', {name: 'Ana Martínez', exact: true}).click();
    await page.keyboard.press('Escape');
    await expect(page.locator('.dispatch-grid thead')).toContainText('Ana Martínez');
    await expect(page.locator('.assignment').first()).toHaveAttribute('title', /OT-001/);
    // An event can have a bounding box while clipped by a zero-height scroll grid.
    expect(await page.locator('.dispatch-grid').last().evaluate(element => element.clientHeight)).toBeGreaterThan(200);
    const appointment = page.locator('.assignment').first();
    await appointment.scrollIntoViewIfNeeded();
    expect(await appointment.evaluate(element => {
      const box = element.getBoundingClientRect();
      return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    })).toBe(true);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.screenshot({path: `/tmp/cisvia-scheduler-${width}.png`, fullPage: true});
    expect(errors).toEqual([]);
  });

  test(`login and table values stay readable at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    await page.goto('/#/login');
    await page.locator('#login-password').fill('example-password');
    await page.getByRole('button', {name: 'Mostrar contraseña'}).click();
    await expect(page.locator('#login-password')).toHaveAttribute('type', 'text');
    await page.getByRole('button', {name: 'Ocultar contraseña'}).click();
    await expect(page.locator('#login-password')).toHaveAttribute('type', 'password');
    await page.screenshot({path: `/tmp/cisvia-login-polish-${width}.png`, fullPage: true});
    const errors = await workspace(page);
    await page.reload();
    await page.goto('/#/clients');
    await expect(page.locator('td').filter({hasText: clientCode})).toHaveCount(2);
    await expect(page.locator('td').filter({hasText: clientCode}).first()).toHaveCSS('white-space', 'normal');
    const alignment = await page.locator('.p-datatable-table').evaluate(table => {
      const headers = Array.from(table.querySelectorAll('thead th')) as HTMLElement[];
      const cells = Array.from(table.querySelectorAll('tbody tr:first-child td')) as HTMLElement[];
      return headers.map((header, index) => {
        const headerBox = header.getBoundingClientRect();
        const cellBox = cells[index].getBoundingClientRect();
        return {left: Math.abs(headerBox.left - cellBox.left), width: Math.abs(headerBox.width - cellBox.width)};
      });
    });
    expect(alignment.every(column => column.left <= 1 && column.width <= 1)).toBe(true);
    const longValueCell = page.locator('td').filter({hasText: clientCode}).first();
    expect(await longValueCell.evaluate(cell => cell.scrollHeight <= cell.clientHeight + 2)).toBe(true);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
    await page.getByRole('button', {name: 'Ayuda de filtros'}).click();
    await expect(page.locator('.filter-help-content')).toContainText('Enter');
    await expect(page.locator('.filter-help-content')).not.toContainText('Combinar condiciones');
    await page.keyboard.press('Escape');
    await expect(page.locator('.filter-help-content')).toBeHidden();
    await page.screenshot({path: `/tmp/cisvia-table-polish-${width}.png`, fullPage: true});
    expect(errors).toEqual([]);
  });
}

test('scheduler tolerates no driver groups and explains advanced filters', async ({page}) => {
  const errors = await workspace(page, false);
  await page.goto('/#/scheduler');
  await expect(page.locator('.dispatch-grid thead')).toContainText('Ana Martínez');
  await page.getByRole('button', {name: 'Ver pedidos', exact: true}).click();
  await page.getByRole('button', {name: 'Ayuda de filtros'}).click();
  await expect(page.locator('.filter-help-content')).toContainText('Combinar condiciones');
  await expect(page.locator('.filter-help-content')).toContainText('>01/09/2026');
  await page.screenshot({path: '/tmp/cisvia-filter-help.png'});
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});

test('sidebar settings support keyboard, Escape and preserve the current screen', async ({page}) => {
  await workspace(page);
  await page.goto('/#/clients');
  await page.locator('#settings-trigger').click();
  const language = page.locator('#sidebar-language');
  await language.focus();
  await language.selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/#\/clients$/);
  await page.locator('#account-trigger').click();
  await expect(page.locator('#account-menu')).toContainText('Test User');
  await page.keyboard.press('Escape');
  await expect(page.locator('#sidebar-settings-panel')).toHaveCount(0);
  await expect(page.locator('#settings-trigger')).toBeFocused();
  await page.locator('#settings-trigger').click();
  await page.screenshot({path: '/tmp/cisvia-header-selectors.png'});
});

test('loader is branded and respects reduced motion before Angular starts', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.route(/\/(main|vendor|runtime|polyfills)\.js/, route => route.abort());
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('#preloader')).toBeVisible();
  await expect(page.locator('#preloader')).toContainText('Preparando tu espacio');
  const animation = await page.locator('.loader-track').evaluate(element => getComputedStyle(element, '::after').animationName);
  expect(animation).toBe('none');
  await page.screenshot({path: '/tmp/cisvia-loader-polish.png'});
});

test('calendar keeps its date when changing language and assignment labels fit', async ({page}) => {
  const errors = await workspace(page);
  await page.goto('/#/scheduler');
  await page.locator('#calendar-date').fill('2026-09-21');
  await page.locator('#calendar-date').dispatchEvent('change');
  await page.locator('#settings-trigger').click();
  await page.locator('#sidebar-language').selectOption('en');
  await expect(page).toHaveURL(/#\/scheduler$/);
  await expect(page.locator('#calendar-date')).toHaveValue('2026-09-21');
  await expect(page.getByRole('button', {name: 'Next day', exact: true})).toBeVisible();
  await page.getByRole('button', {name: 'Next day', exact: true}).click();
  await expect(page.locator('#calendar-date')).toHaveValue('2026-09-22');
  await page.locator('#assignation').click();
  await expect(page).toHaveURL(/#\/chargeOrders\/bulk$/);
  await expect(page.locator('#assignation')).toHaveAttribute('href', '#/chargeOrders/bulk');
  await page.screenshot({path: '/tmp/cisvia-assignment-menu.png'});
  expect(errors).toEqual([]);
});

test('date range dialog keeps cancel and accept controls visible on mobile', async ({page}) => {
  await page.setViewportSize({width: 390, height: 700});
  const errors = await workspace(page);
  await page.goto('/#/orders');
  await page.locator('#date').click();
  const dialog = page.locator('.owl-dt-dialog-container');
  await expect(dialog).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByRole('button', {name: 'Cancelar'})).toBeVisible();
  await expect(page.getByRole('button', {name: 'Aceptar'})).toBeVisible();
  const box = await dialog.boundingBox();
  const cancelBox = await page.getByRole('button', {name: 'Cancelar'}).boundingBox();
  const acceptBox = await page.getByRole('button', {name: 'Aceptar'}).boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(390);
  expect(box.y + box.height).toBeLessThanOrEqual(700);
  expect(cancelBox.height).toBeGreaterThanOrEqual(40);
  expect(acceptBox.height).toBeGreaterThanOrEqual(40);
  expect(cancelBox.y + cancelBox.height).toBeLessThanOrEqual(box.y + box.height);
  expect(acceptBox.y + acceptBox.height).toBeLessThanOrEqual(box.y + box.height);
  expect(acceptBox.y + acceptBox.height).toBeLessThanOrEqual(700);
  const calendar = dialog.locator('.owl-dt-calendar');
  const calendarBox = await calendar.boundingBox();
  const days = calendar.locator('.owl-dt-calendar-cell-content');
  expect(await days.count()).toBeGreaterThanOrEqual(28);
  for (const day of await days.all()) {
    const bounds = await day.boundingBox();
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(calendarBox.y + calendarBox.height + 1);
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(acceptBox.y + 1);
  }
  await expect(dialog).toHaveCSS('border-radius', '16px');
  await page.screenshot({path: '/tmp/cisvia-date-dialog-mobile.png'});
  expect(errors).toEqual([]);
});

test('language selector exposes only Spanish, English, French and Catalan', async ({page}) => {
  await workspace(page);
  await page.goto('/#/home');
  await page.locator('#settings-trigger').click();
  const options = page.locator('#sidebar-language option');
  await expect(options).toHaveCount(4);
  await expect(options).toHaveText(['Español', 'English', 'Français', 'Català']);
  await page.locator('#sidebar-language').selectOption('fr');
  await expect(page.getByRole('heading', {name: 'Accueil'})).toBeVisible();
  await page.locator('#sidebar-language').selectOption('ca');
  await expect(page.getByRole('heading', {name: 'Inici'})).toBeVisible();
});
