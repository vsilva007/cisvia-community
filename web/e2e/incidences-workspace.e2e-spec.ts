import {expect, Page, test} from '@playwright/test';

const task = {id: 'task-1', fid: 'PT_TEST', planningId: 'planning-1', planningFid: 'P_TEST', clientName: 'Cliente prueba', product: 'Gasóleo', status: 4};
const incidence = {id: 'incidence-1', fid: 'PTI_TEST', notes: 'Incidencia de entrega', planningTask: task, created: Date.now(), updated: Date.now()};

async function setup(page: Page) {
  let records = [{...incidence}];
  const writes: string[] = [];
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'admin', name: 'Ana', surname: 'Prueba', role: {permissions: [{name: 'administrator'}]}}}));
  });
  await page.route('http://localhost:9000/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    let json: any = [];
    if (path === '/planningTasks') json = [task];
    if (path === '/planningTask/task-1') json = task;
    if (path === '/planningTaskIncidences' || path === '/planningTaskIncidence') json = records;
    if (path === '/planningTaskIncidence' && request.method() === 'POST') {
      writes.push('create'); json = {...incidence, notes: request.postDataJSON().notes}; records = [json];
    }
    if (path === '/planningTaskIncidence' && request.method() === 'PUT') {
      writes.push('edit'); records[0].notes = request.postDataJSON().notes; json = records[0];
    }
    if (path === '/planningTaskIncidence/incidence-1' && request.method() === 'DELETE') {
      writes.push('delete'); records = []; json = 'incidence-1';
    }
    if (path === '/activity/page') json = {items: [{id: 'activity-1', occurred_at: Date.now(), display_name: 'Ana Prueba Apellidos Completos', action: 'CREATE', entityDetails: [{id: 'entity-1', type: 'Order', label: 'PE_TEST'}]}], hasMore: false};
    await route.fulfill({json});
  });
  return writes;
}

for (const width of [390, 1440]) {
  test(`incidences share CRUD and task navigation at ${width}`, async ({page}) => {
    await page.setViewportSize({width, height: 950});
    const writes = await setup(page);
    await page.goto('/#/incidences');
    await expect(page.locator('.incidences-table tbody tr')).toContainText('PTI_TEST');
    await expect(page.locator('.incidences-table')).toHaveClass(/incidences-table/);
    await expect(page.locator('.incidences-table tbody tr')).toHaveCSS('display', 'table-row');
    await page.screenshot({path: `/tmp/cisvia-incidences-table-${width}.png`, fullPage: true});
    await page.getByRole('button', {name: 'Modificar', exact: true}).click();
    await page.locator('textarea').fill('Nota revisada');
    await page.getByRole('button', {name: 'Guardar', exact: true}).click();
    await expect(page.locator('.incidences-table tbody tr')).toContainText('Nota revisada');
    await page.getByRole('link', {name: 'PT_TEST', exact: true}).click();
    await expect(page).toHaveURL(/incidences\/task-1/);
    await expect(page.locator('page-header h3')).toContainText('PT_TEST');
    await page.goto('/#/incidences/new');
    await page.locator('mat-select').click();
    await page.getByRole('option').first().click();
    await page.locator('#notes').fill('Incidencia nueva');
    await page.getByRole('button', {name: 'Confirmar', exact: true}).click();
    await expect(page).toHaveURL(/#\/incidences$/);
    await expect(page.locator('.incidences-table tbody tr')).toContainText('Incidencia nueva');
    await page.locator('.incidences-table tbody tr').getByRole('button', {name: 'Eliminar', exact: true}).click();
    await page.locator('mat-dialog-container').getByRole('button', {name: 'Confirmar', exact: true}).click();
    await expect(page.locator('.incidences-table tbody tr')).toHaveCount(0);
    expect(writes).toEqual(['edit', 'create', 'delete']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  });
  test(`direct navigation and contextual tracking at ${width}`, async ({page}) => {
    await page.setViewportSize({width, height: 950});
    await setup(page);
    await page.goto('/#/trace');
    await expect(page.locator('.activity-action')).toContainText('Crear');
    await expect(page.locator('.trace-context, .trace-areas')).toHaveCount(0);
    if (width < 992) await page.locator('#menu_toggle').click();
    const assignments = page.locator('#assignation');
    await expect(assignments).toHaveAttribute('href', '#/chargeOrders/bulk');
    await expect(page.locator('#sidebar-menu > .menu_section > ul > li > a[href="#/scheduler"]')).toHaveCount(1);
    await expect(page.locator('#sidebar-menu > .menu_section > ul > li > a[href="#/incidences"]')).toHaveCount(1);
    if (width < 992) await page.locator('.mobile-menu-close').click();
    await page.screenshot({path: `/tmp/cisvia-contextual-tracking-${width}.png`, fullPage: true});
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2)).toBe(true);
  });
}

test('task-specific creation keeps the existing work-order flow', async ({page}) => {
  const writes = await setup(page);
  await page.goto('/#/incidences/task-1/new');
  await expect(page.locator('page-header h3')).toContainText('PT_TEST');
  await expect(page.locator('mat-select')).toHaveCount(0);
  await page.locator('#notes').fill('Incidencia desde la tarea');
  await page.getByRole('button', {name: 'Confirmar', exact: true}).click();
  await expect(page).toHaveURL(/#\/incidences\/task-1\?fid=PT_TEST/);
  await expect(page.locator('.incidences-table tbody tr')).toContainText('Incidencia desde la tarea');
  expect(writes).toEqual(['create']);
});
