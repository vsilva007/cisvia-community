import {expect, test} from '@playwright/test';

for (const enabled of [false, true]) {
  test(`demo login is ${enabled ? 'available' : 'hidden'} by configuration`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { localStorage.clear(); localStorage.setItem('language', 'es'); });
    await page.route('http://localhost:9000/**', route => {
      const path = new URL(route.request().url()).pathname;
      let json: any = [];
      if (path === '/configuration/demo') json = {enabled};
      if (path === '/demo/login') expect(route.request().postDataJSON()).toEqual({token: 'test-demo-jwt'});
      if (path === '/demo/login') json = {
        id: 'de000000-0000-4000-8000-000000000002', fid: 'USR_DEMO', name: 'Demo', surname: 'Cisvia', login: 'cisvia.demo', active: true, basesList: [],
        role: {type: 'DEMO', permissions: [{name: 'orders-home'}, {name: 'users-home'}, {name: 'users-view'}]}
      };
      if (path === '/demo/usage') json = {limit: 5, order: [], charge_order: [], planning: [], planning_task: [], planning_task_incidence: [], assignments: 0};
      if (path === '/user') json = [{id: 'user-1', fid: 'U1', name: 'Admin', surname: 'Cisvia', login: 'admin', active: true, role: {type: 'ADMINISTRATOR', permissions: []}, basesList: []}];
      if (path === '/dashboard/technical') json = {recentAccesses: [], recentActivity: [], activeWebUsers: 0};
      return route.fulfill({json});
    });
    await page.goto('/#/login');
    const button = page.getByRole('button', {name: 'Entrar en la demo'});
    if (!enabled) { await expect(button).toHaveCount(0); return; }
    await button.click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.locator('#demo-access-token').fill('test-demo-jwt');
    await page.getByRole('dialog').getByRole('button', {name: 'Entrar en la demo'}).click();
    await expect(page).toHaveURL(/#\/home/);
    await expect(page.locator('.demo-banner')).toContainText('Modo demo');
    await expect(page.locator('.demo-banner')).toContainText('0/5');
    await page.goto('/#/users');
    await expect(page.getByRole('button', {name: 'Crear', exact: true})).toBeDisabled();
    await page.setViewportSize({width: 390, height: 844});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('demo can edit an owned task without changing its relationships', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'demo', login: 'cisvia.demo', name: 'Demo', surname: 'Cisvia', basesList: [], role: {type: 'DEMO', permissions: ['planning-tasks-home', 'planning-tasks-edit'].map(name => ({name}))}}}));
  });
  let saved: any;
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path === '/demo/usage') json = {order: [], charge_order: [], planning: [], planning_task: ['task-1'], planning_task_incidence: [], assignments: 0};
    if (path === '/planning/planning-1') json = {id: 'planning-1', fid: 'P-DEMO', status: 0, planningTasks: [], order: {id: 'order-1', clients: [], chargeOrders: []}};
    if (path === '/planningTask/task-1') json = {id: 'task-1', fid: 'T-DEMO', planningId: 'planning-1', quantity: 100, address: 'Calle Demo', priority: 0};
    if (path === '/planningTask' && route.request().method() === 'PUT') { saved = route.request().postDataJSON(); json = {...saved, planningId: 'planning-1'}; }
    return route.fulfill({json});
  });
  await page.goto('/#/tasks/task-1/edit');
  await page.locator('#task-quantity').fill('250');
  await page.getByRole('button', {name: 'Guardar', exact: true}).click();
  await expect(page).toHaveURL(/#\/tasks\/planning-1$/);
  expect(saved).toEqual({id: 'task-1', quantity: 250, address: 'Calle Demo', priority: 0});
  expect(errors).toEqual([]);
});

test('queued demo ownership refresh enables edit and delete with alphanumeric IDs', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'demo', login: 'cisvia.demo', name: 'Demo', surname: 'Cisvia', basesList: [], role: {type: 'DEMO', permissions: ['orders-home', 'orders-view', 'orders-edit', 'orders-delete'].map(name => ({name}))}}}));
  });
  let usageRequests = 0;
  const now = Date.now();
  await page.route('http://localhost:9000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    let json: any = [];
    if (path === '/demo/usage') {
      usageRequests++;
      const first = usageRequests === 1;
      if (first) await new Promise(resolve => setTimeout(resolve, 1000));
      json = {order: first ? [] : ['order-1'], charge_order: [], planning: [], planning_task: [], planning_task_incidence: [], assignments: 0};
    }
    if (path === '/orderForUser') json = [{id: 'order-1', fid: 'PE_7K9M4X2R8C', date: now, dateFrom: now, dateTo: now + 7200000, terminal: {id: 'terminal-1', name: 'Terminal'}, cae: {id: 'cae-1', name: 'CAE'}, clients: [], chargeOrders: [], status: 0, notes: 'Demo', historified: false, created: now, updated: now}];
    return route.fulfill({json});
  });
  await page.goto('/#/orders');
  const row = page.locator('tbody tr').filter({hasText: 'PE_7K9M4X2R8C'});
  await expect(row).toBeVisible();
  await expect(row.getByRole('button', {name: 'Modificar', exact: true})).toBeEnabled();
  await expect(row.getByRole('button', {name: 'Eliminar', exact: true})).toBeEnabled();
  expect(usageRequests).toBeGreaterThan(1);
  await expect(row.locator('.entity-fid')).toHaveCSS('white-space', 'nowrap');
  expect(errors).toEqual([]);
});

test('demo access rejects invalid tokens and allows retry', async ({page}) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem('language', 'es'); });
  let attempts = 0;
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/configuration/demo') return route.fulfill({json: {enabled: true}});
    if (path === '/demo/login') { attempts++; return route.fulfill({status: 401, json: {code: 401, message: 'DEMO_TOKEN_INVALID'}}); }
    return route.fulfill({json: []});
  });
  await page.goto('/#/login');
  await page.getByRole('button', {name: 'Entrar en la demo'}).click();
  const dialog = page.getByRole('dialog');
  const submit = dialog.getByRole('button', {name: 'Entrar en la demo'});
  await expect(submit).toBeDisabled();
  await dialog.locator('textarea').fill('invalid');
  await submit.click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(page).toHaveURL(/#\/login/);
  await expect(submit).toBeEnabled();
  expect(attempts).toBe(1);
  await dialog.getByRole('button', {name: 'Cancelar'}).click();
  await expect(dialog).toHaveCount(0);
});

test('administrator manages demo tokens from users on mobile', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'admin', login: 'admin', name: 'Admin', surname: 'Cisvia', basesList: [], role: {type: 'ADMINISTRATOR', permissions: [{name: 'administrator'}]}}}));
  });
  let items: any[] = [];
  const saves: any[] = [];
  await page.route('http://localhost:9000/**', route => {
    const path = new URL(route.request().url()).pathname;
    const method = route.request().method();
    if (path.startsWith('/admin/demo-tokens')) {
      if (method === 'POST' || method === 'PUT') {
        const body = route.request().postDataJSON(); saves.push(body);
        items = [{id: 'token-1', name: body.name, issuedAt: Date.now(), expiresAt: Date.now()+86400000, token: 'signed-demo-token-'+saves.length}];
        return route.fulfill({json: items[0]});
      }
      if (method === 'DELETE') { items = []; return route.fulfill({json: {}}); }
      return route.fulfill({json: {items, total: items.length}});
    }
    return route.fulfill({json: []});
  });
  await page.goto('/#/users');
  await page.getByRole('button', {name: 'Tokens de acceso demo'}).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('[name=duration]')).toHaveValue('24');
  await dialog.locator('[name=name]').fill('Invitación comercial');
  await dialog.locator('[name=unit]').selectOption('weeks');
  await dialog.locator('[name=duration]').fill('2');
  await dialog.getByRole('button', {name: 'Generar token'}).click();
  await expect(dialog.locator('#generated-demo-token')).toHaveValue('signed-demo-token-1');
  await page.screenshot({path: '/tmp/cisvia-demo-tokens-mobile.png', fullPage: true});
  expect(saves[0]).toEqual({name: 'Invitación comercial', duration: 2, unit: 'weeks'});
  await dialog.getByRole('button', {name: 'Modificar', exact: true}).click();
  await expect(dialog.locator('[name=duration]')).toHaveValue('24');
  await dialog.locator('[name=unit]').selectOption('days');
  await dialog.locator('[name=duration]').fill('3');
  await dialog.getByRole('button', {name: 'Guardar', exact: true}).click();
  await expect(dialog.locator('#generated-demo-token')).toHaveValue('signed-demo-token-2');
  await dialog.getByRole('button', {name: 'Eliminar', exact: true}).click();
  await dialog.getByRole('button', {name: 'Eliminar', exact: true}).click();
  await expect(dialog.locator('tbody tr')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
