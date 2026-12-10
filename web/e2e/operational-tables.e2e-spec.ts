import {expect, Page, test} from '@playwright/test';

const longText = 'Texto de demostración especialmente largo para verificar que el contenido permanece legible, completo y alineado con su cabecera';
const now = Date.now();
const product = {id: 'product-1', fid: 'PROD-1', name: 'GASOLINA 98'};
const terminal = {id: 'terminal-1', fid: 'TERM-1', name: `${longText} - Terminal`, address: longText, latitude: 41.4, longitude: 2.1};
const cae = {id: 'cae-1', fid: 'CAE-1', num: 'CAE-001', name: `${longText} - CAE`};
const client = {id: 'client-1', fid: 'CLI-1', name: `${longText} - Cliente`, type: 'Empresa', clientCode: 'CLIENTE-001', cif: 'B12345678'};
const location = {id: 'location-1', fid: 'LOC-1', name: `${longText} - Ubicación`, address: longText, latitude: 41.4, longitude: 2.1};
const orderProduct = {id: 'order-product-1', fid: 'PEP-1', product, quantity: 2250, matched: true, matchedQuantity: 2250};
const orderClient = {id: 'order-client-1', fid: 'PEC-1', client, location, products: [orderProduct]};
const chargeOrderAdapter = {id: 'charge-1', fid: 'OC-1', code: 'CARGA-00001', terminal, products: [{id: 'charge-product-1', product, quantity: 2250}]};
const order = {
  id: 'order-1', fid: 'PE-DEMO-001', date: now, dateFrom: now, dateTo: now + 7200000,
  terminal, cae, clients: [orderClient], chargeOrders: [chargeOrderAdapter], status: 0,
  notes: longText, historified: false, created: now, updated: now
};
const chargeOrder = {
  id: 'charge-1', fid: 'OC-DEMO-001', code: 'CARGA-00001', products: [{id: 'charge-product-1', fid: 'OCP-1', product, quantity: 2250, price: 1.45}],
  order, provider: {id: 'provider-1', fid: 'PROV-1', name: `${longText} - Proveedor`, providerCode: 'P-1', clientCode: 'C-1'},
  terminal, cae, expiration: now + 43200000, optimalUseDate: now + 21600000, status: 0,
  duplicated: false, notes: longText, modality: 'Carga completa con comprobación documental', priority: 2,
  historified: false, created: now, updated: now
};
const planning = {
  id: 'planning-1', fid: 'P-DEMO-001', user: {id: 'driver-1', fid: 'USR-1', name: 'Andrea', surname: 'Conductora', login: 'driver', active: true},
  order, planningTasks: [{id: 'task-1', fid: 'PT-1', planningId: 'planning-1', type: 1, product: product.name, quantity: 2250, status: 0}],
  notes: longText, status: 0, tsStart: now, tsEnd: now + 28800000, historified: false, priority: 2, created: now, updated: now
};

async function mockWorkspace(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', login: 'admin', name: 'Admin', surname: 'Cisvia', basesList: [],
      role: {type: 'ADMINISTRATOR', permissions: [{name: 'administrator'}]}
    }}));
  });
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path.startsWith('/status/')) json = [{id: 0, name: 'Pendiente de confirmación'}];
    if (path === '/order/order-1') json = order;
    if (path === '/chargeOrder/charge-1') json = chargeOrder;
    if (['/orderForUser', '/orderHistoryForUser'].includes(path)) json = [order];
    if (['/chargeOrderForUser', '/chargeOrderHistoryForUser'].includes(path)) json = [chargeOrder];
    if (['/planningForUser', '/planningHistoryForUser'].includes(path)) json = [planning];
    if (path.startsWith('/chargeOrder/assignable/')) json = [chargeOrder];
    if (path.startsWith('/order/assignable/')) json = [order];
    if (path === '/clientForUser') json = [client];
    if (path === '/locationForUser') json = [location];
    if (path === '/product') json = [product];
    return route.fulfill({json});
  });
  return errors;
}

async function expectAlignedTable(page: Page, path: string) {
  await page.goto('/#/' + path);
  const table = page.locator('.p-datatable-table');
  await expect(table.locator('tbody tr')).toHaveCount(1);
  await expect(table).toContainText(longText);
  await expect(page.locator('#preloader')).toBeHidden();
  await page.evaluate(() => document.fonts.ready);
  const result = await table.evaluate(element => {
    const headers = Array.from(element.querySelectorAll('thead th')) as HTMLElement[];
    const cells = Array.from(element.querySelectorAll('tbody tr:first-child td')) as HTMLElement[];
    return {
      columns: headers.length === cells.length,
      aligned: headers.every((header, index) => {
        const head = header.getBoundingClientRect();
        const cell = cells[index].getBoundingClientRect();
        return Math.abs(head.left - cell.left) <= 1 && Math.abs(head.width - cell.width) <= 1;
      }),
      clipped: cells.flatMap((cell, index) => cell.scrollHeight > cell.clientHeight + 2 || cell.scrollWidth > cell.clientWidth + 2
        ? [{index, clientWidth: cell.clientWidth, scrollWidth: cell.scrollWidth, clientHeight: cell.clientHeight, scrollHeight: cell.scrollHeight, text: cell.textContent?.trim()}]
        : [])
    };
  });
  const cards = page.viewportSize()!.width < 768;
  expect(result).toEqual({columns: true, aligned: !cards, clipped: []});
  for (const header of cards ? [] : await table.locator('thead th').all()) {
    await expect(header).toHaveCSS('white-space', 'nowrap');
    expect(await header.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
  const actions = page.locator('page-header .title_right');
  await expect(actions).toHaveCSS('justify-content', 'center');
  const actionPositions = await actions.locator('button').evaluateAll(buttons => buttons.map(button => {
    const b = button.getBoundingClientRect(); return {left: b.left, right: b.right, top: b.top};
  }));
  const actionsBox = await actions.boundingBox();
  for (const row of [...new Set(actionPositions.map(button => button.top))]) {
    const buttons = actionPositions.filter(button => button.top === row).sort((a, b) => a.left - b.left);
    expect(Math.abs((buttons[0].left + buttons[buttons.length - 1].right) / 2 - (actionsBox.x + actionsBox.width / 2))).toBeLessThanOrEqual(2);
    for (let i = 1; i < buttons.length; i++) expect(buttons[i].left - buttons[i - 1].right).toBeGreaterThanOrEqual(12);
  }
  const filterBox = await page.locator('#date').boundingBox();
  expect(actionsBox.y + actionsBox.height).toBeLessThanOrEqual(filterBox.y);
  for (const badge of await table.locator('.badge').all()) {
    await expect(badge).toHaveCSS('white-space', cards ? 'normal' : 'nowrap');
    expect(await badge.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
  const dates = table.locator('.cell-date');
  for (const date of await dates.all()) {
    await expect(date).toHaveCSS('white-space', cards ? 'normal' : 'nowrap');
    expect(await date.evaluate(element => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  }
  if (path === 'chargeOrders') {
    await table.locator('.cell-clamp').filter({hasText: longText}).last().hover();
    await expect(page.locator('.mat-mdc-tooltip-surface')).toContainText(longText);
  }
  expect(await page.locator('p-table').first().evaluate(element => parseFloat(getComputedStyle(element).marginTop))).toBeGreaterThanOrEqual(16);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
}

for (const width of [390, 768, 1440]) {
  test(`operational tables remain aligned with long values at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await mockWorkspace(page);
    for (const path of ['orders', 'chargeOrders', 'plannings']) await expectAlignedTable(page, path);
    expect(errors).toEqual([]);
  });
}

test('assignment items are visually separated and responsive', async ({page}) => {
  await page.setViewportSize({width: 390, height: 900});
  const errors = await mockWorkspace(page);
  await page.goto('/#/chargeOrders/bulk');
  const cards = page.locator('.assignment-card');
  await expect(cards).toHaveCount(2);
  for (const card of await cards.all()) {
    await expect(card).toHaveCSS('border-radius', '12px');
    expect(await card.evaluate(element => getComputedStyle(element).borderLeftWidth)).toBe('3px');
  }
  const panels = page.locator('.charge-order-panel, .order-panel');
  for (const panel of await panels.all()) {
    await expect(panel).toHaveCSS('position', 'static');
    expect(await panel.evaluate(element => element.clientWidth <= 342)).toBe(true);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  expect(errors).toEqual([]);
});


test('delete confirmation is rounded, spaced and readable on mobile', async ({page}) => {
  await page.setViewportSize({width: 390, height: 700});
  const errors = await mockWorkspace(page);
  await page.goto('/#/orders');
  await page.locator('tbody').getByRole('button', {name: 'Eliminar', exact: true}).click();
  const dialog = page.locator('.mat-mdc-dialog-surface');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('border-radius', '20px');
  const heading = dialog.locator('h2');
  await expect(heading).toHaveCSS('white-space', 'normal');
  expect(await heading.evaluate(element => {
    const range = document.createRange(); range.selectNodeContents(element);
    return range.getBoundingClientRect().right <= element.closest('.mat-mdc-dialog-surface').getBoundingClientRect().right - 12;
  })).toBe(true);
  const cancel = dialog.getByRole('button', {name: 'Cancelar', exact: true});
  const confirm = dialog.getByRole('button', {name: 'Confirmar', exact: true});
  await expect(confirm).toHaveClass(/btn-danger/);
  const first = await cancel.boundingBox(), second = await confirm.boundingBox();
  expect(second.x - first.x - first.width).toBeGreaterThanOrEqual(10);
  expect(second.y + second.height).toBeLessThanOrEqual(700);
  await page.screenshot({path: '/tmp/cisvia-delete-modal.png'});
  await cancel.click();
  await expect(dialog).not.toBeVisible();
  expect(errors).toEqual([]);
});


test('assignment and planning dialogs keep actions separate from scrolling content', async ({page}) => {
  await page.setViewportSize({width: 390, height: 700});
  const errors = await mockWorkspace(page);
  await page.goto('/#/chargeOrders/bulk');
  await expect(page.locator('.assignment-card-order')).toBeVisible();
  await page.evaluate(() => {
    const component = (window as any).ng.getComponent(document.querySelector('app-bulk-charge-order'));
    component.onDrop({data: 'charge-1', event: {target: document.querySelector('.assignment-card-order')}});
  });
  let dialog = page.locator('.mat-mdc-dialog-surface');
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS('border-radius', '20px');
  await expect(dialog.locator('mat-dialog-actions')).toBeVisible();
  await expect(dialog).toHaveCSS('opacity', '1');
  const assignmentActions = await dialog.locator('mat-dialog-actions').boundingBox();
  expect(assignmentActions.y + assignmentActions.height).toBeLessThanOrEqual(700);
  await page.screenshot({path: '/tmp/cisvia-assignment-modal.png'});
  await dialog.getByRole('button', {name: 'Descartar', exact: true}).click();
  await page.goto('/#/scheduler');
  await expect(page.locator('app-schedule-v2')).toBeVisible();
  await page.evaluate(() => {
    const component = (window as any).ng.getComponent(document.querySelector('app-schedule-v2'));
    component.users = [{id: 'driver-1', name: 'Ana', surname: 'Martínez'}];
    component.orders = [{id: 'order-1', fid: 'PEDIDO-001', dateFrom: Date.now(), dateTo: Date.now() + 3600000}];
    component.selectedUser = 'driver-1'; component.selectedOrder = 'order-1';
    component.beforeAssignOrderToUser(Date.now(), false);
  });
  dialog = page.locator('.mat-mdc-dialog-surface');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('mat-dialog-actions')).toBeVisible();
  const actions = await dialog.locator('mat-dialog-actions').boundingBox();
  expect(actions.y + actions.height).toBeLessThanOrEqual(700);
  await page.screenshot({path: '/tmp/cisvia-planning-modal.png'});
  await dialog.getByRole('button', {name: 'Descartar', exact: true}).click();
  expect(errors).toEqual([]);
});

for (const [path, endpoint, record] of [['orders', 'orderForUser', order], ['chargeOrders', 'chargeOrderForUser', chargeOrder], ['plannings', 'planningForUser', planning]] as const) {
  test(`CSV exports all loaded ${path} or just the selection`, async ({page}) => {
    const errors = await mockWorkspace(page);
    await page.route(`**/${endpoint}`, route => route.fulfill({json: [record, {...record, id: record.id + '-2', fid: 'SECOND-RECORD'}]}));
    await page.goto('/#/' + path);
    await expect(page.locator('tbody tr')).toHaveCount(2);
    const exportCsv = async () => {
      const pending = page.waitForEvent('download');
      pending.catch(() => {});
      const consoleErrors: string[] = [];
      page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
      await page.getByRole('button', {name: /Exportar/}).click();
      expect(consoleErrors).toEqual([]);
      const download = await pending;
      const stream = await download.createReadStream();
      const chunks: Buffer[] = []; for await (const chunk of stream) chunks.push(chunk);
      return Buffer.concat(chunks).toString('utf8');
    };
    const all = await exportCsv();
    expect(all).toContain(record.fid); expect(all).toContain('SECOND-RECORD');
    await page.locator('tbody tr').last().getByRole('checkbox').check();
    const selected = await exportCsv();
    expect(selected).toContain('SECOND-RECORD'); expect(selected).not.toContain('"' + record.fid + '"');
    expect(errors).toEqual([]);
  });
}

test('empty validation messages do not render colored blocks in creation forms', async ({page}) => {
  await mockWorkspace(page);
  await page.goto('/#/orders/new');
  await expect(page.locator('mat-horizontal-stepper')).toBeVisible();
  const messages = page.locator('.help-error-block');
  expect(await messages.count()).toBeGreaterThan(0);
  for (const message of await messages.all()) await expect(message).not.toBeVisible();
});

test('dependency conflicts reach the web as a business notification', async ({page}) => {
  await mockWorkspace(page);
  await page.route('**/product/product-1', route => route.fulfill({status: 409, json: {code: 409, message: 'ENTITY_IN_USE'}}));
  await page.goto('/#/products');
  await page.locator('mat-cell').getByRole('button', {name: 'Eliminar', exact: true}).click();
  await page.locator('app-confirm-delete').getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('.toast-error')).toContainText('otros registros lo utilizan');
  await expect(page.locator('mat-table')).toContainText('GASOLINA 98');
  await expect(page.locator('.toast-error')).toHaveCount(1);
});

test('server failures show a safe message and support reference', async ({page}) => {
  await mockWorkspace(page);
  await page.route('**/product', route => route.fulfill({status: 500, json: {code: 500, message: 'SERVER_ERROR', reference: 'reference-test-123'}}));
  await page.goto('/#/products');
  await expect(page.locator('.toast-error')).toContainText('reference-test-123');
  await expect(page.locator('.toast-error')).not.toContainText('SQLException');
});

test('successful operations can report an activity-log warning', async ({page}) => {
  await mockWorkspace(page);
  await page.route('**/product', route => route.fulfill({json: [product], headers: {'X-Cisvia-Warning': 'ACTIVITY_LOG_UNAVAILABLE', 'Access-Control-Expose-Headers': 'X-Cisvia-Warning'}}));
  await page.goto('/#/products');
  await expect(page.locator('mat-table')).toContainText('GASOLINA 98');
  await expect(page.locator('.toast-warning')).toContainText('no se pudo guardar el registro');
});

test('request timeouts notify even when callers handle the error', async ({page}) => {
  await mockWorkspace(page);
  await page.goto('/#/products');
  await expect(page.locator('mat-table')).toContainText('GASOLINA 98');
  await page.route('**/product', async route => {
    await new Promise(resolve => setTimeout(resolve, 500));
    await route.fulfill({json: [product]}).catch(() => {});
  });
  await page.evaluate(() => {
    const component = (window as any).ng.getComponent(document.querySelector('app-product-list'));
    component.productService.http.get('product', undefined, 30).subscribe({error: () => {}});
  });
  await expect(page.locator('.toast-error')).toHaveCount(1);
  await expect(page.locator('.toast-error')).toContainText('tardado demasiado');
});

test('charge dates save typed timestamps and unlinking preserves the order', async ({page}) => {
  const errors = await mockWorkspace(page);
  let savedDate = 0;
  await page.route('**/chargeOrder/charge-1/expiration?*', route => {
    savedDate = Number(new URL(route.request().url()).searchParams.get('value'));
    return route.fulfill({json: {...chargeOrder, expiration: savedDate}});
  });
  await page.route('**/chargeOrder/charge-1/detachOrder', route => route.fulfill({json: {...chargeOrder, order: null, status: 0}}));
  await page.goto('/#/chargeOrders');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.evaluate(() => {
    const component = (window as any).ng.getComponent(document.querySelector('app-charge-order-list'));
    component.saveDate(component.chargeOrders[0], 'expiration', new Date(2026, 10, 25, 15, 30));
  });
  await expect.poll(() => savedDate).toBe(new Date(2026, 10, 25, 15, 30).getTime());
  await page.getByRole('button', {name: 'Desvincular pedido', exact: true}).click();
  await page.locator('.mat-mdc-dialog-surface').getByRole('button', {name: 'Confirmar', exact: true}).click();
  await expect(page.locator('.toast-success').last()).toContainText('Pedido desvinculado');
  await expect(page.getByRole('button', {name: 'Desvincular pedido', exact: true})).toBeDisabled();
  expect(errors).toEqual([]);
});

test('completion loads the modal and preserves edited quantities through filters', async ({page}) => {
  const errors = await mockWorkspace(page);
  const tasks = [
    {id: 'task-load', fid: 'LOAD-1', type: 1, product: 'GASOLINA 98', quantity: 100, priority: 1, status: 0, orderProductReference: 'charge-product-1'},
    {id: 'task-unload', fid: 'UNLOAD-1', type: 2, product: 'GASOLINA 98', quantity: 100, priority: 2, status: 0, orderProductReference: 'order-product-1'}
  ];
  await page.route('**/planningTask?planningId=*', route => route.fulfill({json: tasks}));
  await page.route('**/planning/quantities/planning-1', route => route.fulfill({json: []}));
  let submitted: any;
  await page.route('**/planning/complete/planning-1', route => {submitted = route.request().postDataJSON(); return route.fulfill({json: {...planning, status: 5}});});
  await page.goto('/#/plannings');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.evaluate(() => {
    const component = (window as any).ng.getComponent(document.querySelector('app-planning-list'));
    component.beforeComplete('planning-1', 'P-DEMO-001', 0);
  });
  const dialog = page.locator('app-confirm-planning-quantities');
  await expect(dialog.locator('mat-row')).toHaveCount(2);
  const quantities = dialog.locator('input[type=number]');
  await quantities.nth(0).fill('125'); await quantities.nth(1).fill('125');
  await dialog.getByPlaceholder('Buscar por código, nombre o descripción…', {exact: true}).fill('UNLOAD-1');
  await expect(dialog.locator('mat-row')).toHaveCount(1);
  await dialog.getByRole('button', {name: 'Confirmar', exact: true}).click();
  await expect.poll(() => submitted?.planningTaskQuantities?.length).toBe(2);
  expect(submitted.planningTaskQuantities.map((item: any) => item.task.confirmedQuantity)).toEqual([125, 125]);
  expect(errors).toEqual([]);
});

test('mobile navigation exposes tracking and preserves nested menu expansion', async ({page}) => {
  const errors = await mockWorkspace(page);
  await page.setViewportSize({width: 390, height: 700});
  await page.goto('/#/orders');
  await page.locator('#menu_toggle').click();
  await expect(page.locator('body')).toHaveClass(/mobile-menu-open/);
  await page.locator('#administration').click();
  await expect(page.locator('body')).toHaveClass(/mobile-menu-open/);
  const tracking = page.locator('#main-navigation').getByRole('link', {name: 'Registro de seguimiento', exact: true});
  await tracking.scrollIntoViewIfNeeded();
  await expect(tracking).toBeVisible();
  await page.screenshot({path: '/tmp/cisvia-mobile-navigation-sep20.png'});
  await tracking.click();
  await expect(page).toHaveURL(/#\/trace/);
  await expect(page.locator('body')).not.toHaveClass(/mobile-menu-open/);
  expect(errors).toEqual([]);
});

test('mobile charts fit and open fullscreen with a quick return home', async ({page}) => {
  const errors = await mockWorkspace(page);
  await page.setViewportSize({width: 390, height: 700});
  await page.route('**/dashboard/*ByDay', route => route.fulfill({json: [{date: Date.now(), count: 4}]}));
  await page.goto('/#/home');
  const expand = page.getByRole('button', {name: 'Pantalla completa', exact: true}).first();
  await expand.scrollIntoViewIfNeeded();
  await expand.click();
  const dialog = page.locator('.report-fullscreen');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.mat-mdc-dialog-inner-container')).toHaveCSS('opacity', '1');
  await expect(dialog.locator('svg')).toBeVisible();
  expect((await dialog.boundingBox()).width).toBeLessThanOrEqual(390);
  await page.screenshot({path: '/tmp/cisvia-mobile-chart-sep20.png'});
  await dialog.getByRole('button', {name: 'Volver a inicio', exact: true}).click();
  await expect(dialog).not.toBeVisible();
  await expect(expand).toBeFocused();
  expect(errors).toEqual([]);
});

test('charge expiration calendar saves without pressing Enter', async ({page}) => {
  const errors = await mockWorkspace(page);
  let savedDate = 0;
  await page.route('**/chargeOrder/charge-1/expiration?*', route => {
    savedDate = Number(new URL(route.request().url()).searchParams.get('value'));
    return route.fulfill({json: {...chargeOrder, expiration: savedDate}});
  });
  await page.goto('/#/chargeOrders');
  await page.locator('tbody tr').first().locator('td').nth(8).dblclick();
  const picker = page.locator('.owl-dt-dialog-container');
  await expect(picker).toBeVisible();
  await picker.locator('.owl-dt-calendar-cell:not(.owl-dt-calendar-cell-disabled)').last().click();
  await picker.getByRole('button', {name: 'Aceptar', exact: true}).click();
  await expect.poll(() => savedDate).toBeGreaterThan(Date.now());
  await expect(page.locator('[id^=expiration_]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 820, 1280]) {
  test(`viewport ${width} keeps navigation visible and scrolls back to top`, async ({page}) => {
    const errors = await mockWorkspace(page);
    await page.setViewportSize({width, height: 700});
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.route('**/orderForUser', route => route.fulfill({json:
      Array.from({length: 20}, (_, index) => ({...order, id: `order-${index}`, fid: `PE_${index}`}))
    }));
    await page.goto('/#/orders');
    await expect(page.locator('tbody tr')).toHaveCount(10);
    const back = page.getByRole('button', {name: 'Volver arriba', exact: true});
    await expect(back).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const panel = await page.locator('.right_col').boundingBox();
    expect(panel.x + panel.width).toBeLessThanOrEqual(width);
    if (width <= 991) expect(panel.width).toBe(width);
    if (width <= 991) await page.locator('#menu_toggle').click();
    await page.locator('#settings-trigger').click();
    const languageMenu = await page.locator('#sidebar-language').boundingBox();
    expect(languageMenu.x).toBeGreaterThanOrEqual(0);
    expect(languageMenu.x + languageMenu.width).toBeLessThanOrEqual(width);
    await page.locator('#settings-trigger').click();
    if (width <= 991) await page.locator('.mobile-menu-close').click();
    await page.evaluate(() => window.scrollTo(0, 700));
    await expect(back).toBeVisible();
    if (width > 991) expect((await page.locator('#main-navigation .nav_title').boundingBox()).y).toBe(0);
    await back.click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await expect(back).toBeHidden();
    await expect(page.locator(width <= 991 ? '#menu_toggle' : '#sidebar-menu a.current-page')).toBeFocused();
    if (width <= 991) {
      await page.evaluate(() => window.scrollTo(0, 700));
      await expect(back).toBeVisible();
      await page.locator('#menu_toggle').click();
      await expect(page.locator('body')).toHaveClass(/mobile-menu-open/);
      await expect(back).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    expect(errors).toEqual([]);
  });
}

for (const width of [390, 1440]) {
  test(`essential sidebar order workspace at ${width}px`, async ({page}) => {
    await page.setViewportSize({width, height: 1000});
    const errors = await mockWorkspace(page);
    await page.goto('/#/orders');
    await expect(page.locator('.order-summary-item').first()).toContainText('1');
    await expect(page.locator('.order-summary-item').nth(1)).toContainText('Nuevo');
    const remove = page.locator('page-header button').filter({hasText: 'Eliminar'});
    await expect(remove).toBeDisabled();
    await page.locator('tbody mat-checkbox input').check();
    await expect(remove).toBeEnabled();
    await expect(page.locator('.order-result-count')).toContainText('1 Seleccionado');
    if (width < 768) {
      await expect(page.locator('.mobile-order-create')).toBeVisible();
      await expect(page.locator('tbody tr')).toHaveCSS('display', 'grid');
    } else {
      await expect(page.locator('.left_col.menu_fixed')).toHaveCSS('width', '220px');
    }
    await page.screenshot({path: `/tmp/cisvia-essential-orders-${width}.png`, fullPage: true});
    const filter = page.locator('input[placeholder="Buscar por cliente, referencia o destino…"]');
    await filter.fill('no-matching-order');
    await filter.press('Enter');
    await expect(page.locator('.order-summary-item').first()).toContainText('0');
    await expect(page.locator('tbody tr')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test('state summaries and badges share colors across operational entities', async ({page}) => {
  await mockWorkspace(page);
  for (const path of ['orders', 'chargeOrders', 'plannings']) {
    await page.goto('/#/' + path);
    const summary = page.locator('app-status-summary .order-summary-item[data-tone="new"]');
    const badge = page.locator('app-status-badge .entity-status-badge').first();
    await expect(summary).toContainText('1');
    await expect(badge).toHaveAttribute('data-tone', 'new');
    await expect(summary.locator('i')).toHaveCSS('background-color', 'rgb(229, 240, 252)');
    await expect(badge).toHaveCSS('background-color', 'rgb(229, 240, 252)');
    await expect(page.locator('.filter-search-icon').first()).toBeVisible();
  }
});


test('desktop historical tables share live styles and keep identifiers on one line', async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  const errors = await mockWorkspace(page);
  for (const route of ['orders', 'chargeOrders', 'plannings']) {
    let liveStyle: unknown;
    for (const prefix of ['', 'history/']) {
      await page.goto('/#/' + prefix + route);
      const entity = {orders: 'order', chargeOrders: 'charge-order', plannings: 'planning'}[route];
      const table = page.locator('app-' + entity + (prefix ? '-history' : '') + '-list .orders-table');
      await expect(table.locator('tbody tr')).toHaveCount(1);
      await expect(table.locator('td.entity-fid')).toHaveCSS('white-space', 'nowrap');
      const style = await table.evaluate(element => {
        const header = getComputedStyle(element.querySelector('th')!);
        const cell = getComputedStyle(element.querySelector('td.entity-fid')!);
        const badge = getComputedStyle(element.querySelector('.entity-status-badge')!);
        return {header: header.backgroundColor, padding: cell.padding, badge: badge.backgroundColor, font: cell.fontSize};
      });
      if (!prefix) liveStyle = style;
      else expect(style).toEqual(liveStyle);
      await expect(table.locator('.entity-status-badge')).toContainText('Nuevo');
      if (prefix) await page.screenshot({path: '/tmp/cisvia-desktop-history-' + route + '.png', fullPage: true});
    }
  }
  expect(errors).toEqual([]);
});
