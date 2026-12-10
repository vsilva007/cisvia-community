import {expect, test, Page} from '@playwright/test';

const productName = 'Producto con un nombre largo para comprobar que el texto se muestra completo';

async function prepareOrder(page: Page, failSecond = false) {
  const errors: string[] = [];
  const submitted: any[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {
      id: 'test-user', name: 'Test', surname: 'User', basesList: [],
      role: {permissions: [{name: 'administrator'}]}
    }}));
  });
  let releaseFirst: () => void;
  const firstResponse = new Promise<void>(resolve => releaseFirst = resolve);
  // Every backend request is mocked, including writes and the destination order list.
  await page.route('http://localhost:9000/**', async route => {
    const path = new URL(route.request().url()).pathname;
    const location = {id: 'location-1', name: 'Almacén de prueba'};
    let json: any = [];
    if (path === '/order' && route.request().method() === 'POST') {
      submitted.push(route.request().postDataJSON());
      if (submitted.length === 1) await firstResponse;
      if (failSecond && submitted.length === 2) {
        return route.fulfill({status: 500, json: {message: 'Test failure'}});
      }
      json = {id: 'test-' + submitted.length, fid: 'TEST-' + submitted.length};
    } else if (path.startsWith('/clientForUser/')) {
      json = [{id: 'client-1', name: 'Cliente de prueba', locations: [location]}];
    } else if (path.startsWith('/locationForUser/')) {
      json = [location];
    } else if (path === '/product') {
      json = [{id: 'product-1', name: productName}, {id: 'product-2', name: 'Gasóleo'}];
    }
    return route.fulfill({json});
  });
  await page.goto('/#/orders/new');
  await page.getByRole('button', {name: 'Añadir cliente', exact: true}).click();
  const dialog = page.locator('app-add-order-client');
  await dialog.locator('#client').fill('Cliente');
  await page.getByRole('option', {name: 'Cliente de prueba'}).click();
  await dialog.locator('#location').click();
  await page.getByRole('option', {name: 'Almacén de prueba'}).click();
  await dialog.locator('#quantity-0').fill('1250');
  await dialog.locator('#quantity-1').fill('50');
  await expect(dialog.locator('#quantity-0')).toHaveValue('1250');
  const fits = await dialog.locator('.order-product').first().evaluate(row => {
    const field = row.querySelector('mat-form-field')!.getBoundingClientRect();
    const label = row.querySelector('label')!;
    const bounds = row.getBoundingClientRect();
    return field.top >= bounds.top && field.bottom <= bounds.bottom && label.scrollWidth <= label.clientWidth;
  });
  expect(fits).toBe(true);
  await dialog.getByRole('button', {name: 'Confirmar', exact: true}).click();
  await expect(page.locator('#clients')).toContainText(productName);
  await expect(page.locator('#clients')).toContainText('1250 L');
  await page.getByRole('button', {name: 'Siguiente', exact: true}).first().click();
  await page.locator('input#date').fill('31/12/2099');
  await page.locator('input#dateFrom').fill('09:00');
  await page.locator('input#dateTo').fill('15:00');
  await page.locator('input#dateTo').press('Tab');
  await page.getByRole('button', {name: 'Siguiente', exact: true}).last().click();
  await expect(page.locator('#c_clients')).toBeVisible();
  return {submitted, errors, releaseFirst: () => releaseFirst()};
}

for (const repetitions of [1, 3]) {
  test(`pedido confirms exactly ${repetitions} order(s) and returns to the list`, async ({page}) => {
    const state = await prepareOrder(page);
    const slider = page.locator('app-add-order input[matSliderThumb]');
    await slider.focus();
    for (let index = 1; index < repetitions; index++) await slider.press('ArrowRight');
    await expect(slider).toHaveValue(String(repetitions));
    const confirm = page.getByRole('button', {name: 'Confirmar', exact: true});
    await confirm.click();
    await expect(confirm).toBeDisabled();
    await expect(slider).toBeDisabled();
    expect(state.submitted).toHaveLength(1);
    state.releaseFirst();
    await expect(page).toHaveURL(/#\/orders$/);
    expect(state.submitted).toHaveLength(repetitions);
    expect(state.submitted[0].clients[0].products[0].quantity).toBe(1250);
    expect(state.errors).toEqual([]);
  });
}

test('pedido stops repeated creation on failure and shows how many were saved', async ({page}) => {
  const state = await prepareOrder(page, true);
  const slider = page.locator('app-add-order input[matSliderThumb]');
  await slider.focus();
  await slider.press('ArrowRight');
  await slider.press('ArrowRight');
  await page.getByRole('button', {name: 'Confirmar', exact: true}).click();
  state.releaseFirst();
  await expect(page.locator('.toast-error')).toContainText('1 de 3');
  await expect(page.getByRole('button', {name: 'Confirmar', exact: true})).toBeEnabled();
  expect(state.submitted).toHaveLength(2);
  expect(state.errors).toEqual([]);
});
