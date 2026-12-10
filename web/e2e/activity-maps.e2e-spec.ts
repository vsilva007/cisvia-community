import {expect, Page, test} from '@playwright/test';

async function workspace(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('language', 'es');
    localStorage.setItem('currentUser', JSON.stringify({user: {id: 'admin', login: 'admin', name: 'Admin', basesList: [], role: {permissions: [{name: 'administrator'}, {name: 'reports-home'}]}}}));
  });
  await page.route('http://localhost:9000/**', route => route.fulfill({json: []}));
  await page.route('**/maps/google/usage', route => route.fulfill({json: {enabled: true, limit: 300, requests: 0, remaining: 300}}));
  let reserved = 0;
  await page.route('**/maps/google/reserve', route => route.fulfill({json: {allowed: true, browserKey: 'test-browser-key', enabled: true, limit: 300, requests: ++reserved, remaining: 300 - reserved}}));
  await page.route('https://maps.googleapis.com/maps/api/js**', route => {
    const callback = new URL(route.request().url()).searchParams.get('callback');
    return route.fulfill({contentType: 'application/javascript', body: `
      window.google = {maps: {
        Map: class { constructor(element, options) { window.mapCenters = [...(window.mapCenters || []), options.center]; element.textContent = 'Interactive Google map'; } setCenter() {} setZoom() {} setOptions() {} addListener() {} },
        Circle: class {setMap() {} setCenter() {}}, event: {clearInstanceListeners() {}},
        Geocoder: class {geocode(request, complete) {
          const result = window.googleTestResult || {lat: 0, lng: 2.17, address: 'Carrer de prova, Barcelona'};
          complete([{geometry: {location: {lat: () => result.lat, lng: () => result.lng}}, formatted_address: result.address}], 'OK');
        }}
      }}; window['${callback}']();`
    });
  });
}

for (const provider of ['none', 'google', 'bing', 'both']) {
  test(`location search with ${provider} configured`, async ({page}) => {
    if (provider === 'both') await page.setViewportSize({width: 390, height: 700});
    await workspace(page);
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/configuration/maps', route => route.fulfill({json: {
      bing: ['bing', 'both'].includes(provider) ? 'test-bing' : '',
      google: ['google', 'both'].includes(provider)
    }}));
    const googleRequests: string[] = [];
    page.on('request', request => { if (/maps\.googleapis\.com|maps\.gstatic\.com/.test(request.url())) googleRequests.push(request.url()); });
    await page.addInitScript(() => {
      (window as any).Microsoft = {Maps: {
        Map: class {entities = {clear() {}, push() {}}; setView() {} dispose() {}},
        Location: class {constructor(public latitude: number, public longitude: number) {}},
        Pushpin: class {}, Events: {addHandler() {}},
        loadModule(names: string[], callback: any) {(window as any).loadedMapModules = names; callback();},
        AutosuggestManager: class {attachAutosuggest() {} dispose() {}},
        Search: {SearchManager: class {
          geocode(request: any) {request.callback({results: [{location: {latitude: 0, longitude: 2.17}, address: {formattedAddress: 'Carrer de prova, Barcelona'}}]});}
        }}
      }};
    });
    await page.goto('/#/locations/new');
    await page.getByRole('button', {name: 'Buscar', exact: true}).first().click();
    const dialog = page.locator('app-find-location');
    const bing = dialog.getByRole('button', {name: 'Bing Maps'});
    const google = dialog.getByRole('button', {name: 'Google Maps'});
    if (provider === 'none') {
      await expect(bing).toBeDisabled(); await expect(google).toBeDisabled();
      await expect(dialog.getByRole('status')).toBeVisible();
      await expect(dialog.getByRole('button', {name: 'Confirmar'})).toBeDisabled();
    } else {
      const bingFirst = provider !== 'google';
      await expect(bingFirst ? bing : google).toBeEnabled();
      await expect(bingFirst ? bing : google).toHaveAttribute('aria-pressed', 'true');
      if (provider !== 'both') await expect(bingFirst ? google : bing).toBeDisabled();
      await dialog.locator(bingFirst ? '#location-query-bing' : '#location-query').fill('Barcelona');
      await dialog.getByRole('button', {name: 'Buscar', exact: true}).click();
      await expect(dialog).toContainText('Carrer de prova, Barcelona');
      if (bingFirst) expect(await page.evaluate(() => (window as any).loadedMapModules)).toContain('Microsoft.Maps.Search');
      if (provider === 'both') {
        await google.click();
        await expect(google).toHaveAttribute('aria-pressed', 'true');
        await dialog.locator('#location-query').fill('Barcelona');
        await dialog.getByRole('button', {name: 'Buscar', exact: true}).click();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
      await dialog.getByRole('button', {name: 'Confirmar'}).click();
      await expect(page.locator('#address').first()).toHaveValue('Carrer de prova, Barcelona');
      await expect(page.locator('#latitude').first()).toHaveValue('0');
    }
    expect(errors).toEqual([]);
    if (provider === 'google' || provider === 'both') expect(googleRequests.length).toBeGreaterThan(0);
    else expect(googleRequests).toEqual([]);
  });
}

test('activity defaults to today and uses bounded cursor pagination', async ({page}) => {
  await workspace(page);
  const requests: any[] = [];
  await page.route('**/activity/page', route => {
    const request = route.request().postDataJSON(); requests.push(request);
    return route.fulfill({json: {items: [{id: request.beforeId ? 'second' : 'first', occurred_at: Date.now(), user_name: 'admin', display_name: 'Ana Martínez', action: 'CREATE', entities: 'Product: GASOLINA 98'}], hasMore: !request.beforeId}});
  });
  await page.goto('/#/trace');
  await expect(page.locator('tbody')).toContainText('GASOLINA 98');
  expect(requests[0].limit).toBe(25);
  const today = new Date(); today.setHours(0, 0, 0, 0);
  expect(requests[0].start).toBe(+today);
  await page.getByRole('button', {name: 'Siguiente', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Siguiente', exact: true})).toBeDisabled();
  expect(requests[1].beforeId).toBe('first');
  await page.getByRole('button', {name: 'Anterior', exact: true}).click();
  await expect(page.getByRole('button', {name: 'Anterior', exact: true})).toBeDisabled();
  expect(requests[2].beforeId).toBeUndefined();
});

test('home refreshes tracking and active web users every minute', async ({page}) => {
  await workspace(page);
  await page.clock.install();
  let requests = 0;
  await page.route('**/dashboard/businessInsights', route => route.fulfill({json: {}}));
  await page.route('**/dashboard/technicalInsights', route => {
    requests++;
    return route.fulfill({json: {activeWebUsers: 2, webUsers: [{label: 'Ana Martínez', value: Date.now()}], recentTraces: Array.from({length: 10}, (_, index) => ({label: 'Ana Martínez', detail: 'CREATE', value: Date.now(), entities: `Product: ${index}`}))}});
  });
  await page.route('**/maps/google/usage', route => route.fulfill({json: {enabled: true, requests: 42, limit: 300, day: '2026-09-18', timezone: 'Europe/Madrid'}}));
  await page.goto('/#/home');
  await expect(page.locator('.google-quota')).toContainText('42 / 300');
  expect(await page.locator('.visible-sessions').evaluate(element => parseFloat(getComputedStyle(element).marginBottom))).toBeGreaterThanOrEqual(16);
  await expect(page.locator('.active-web-kpi strong')).toHaveText('2');
  await expect(page.locator('.visible-sessions')).toContainText('Ana Martínez');
  await expect(page.getByRole('heading', {name: 'Registro de seguimiento'}).locator('..').locator('.insight-row')).toHaveCount(10);
  expect(requests).toBe(1);
  await page.clock.fastForward(61000);
  await expect.poll(() => requests).toBe(2);
});


test('activity links keep filters and show full names and multiline entities', async ({page}) => {
  await workspace(page);
  const id = 'c8a0a56e-88f7-4f90-9262-fbcf6dd805f2';
  const label = 'PROD-98 · Gasolina 98 para distribución y operaciones logísticas con un nombre suficientemente largo para comprobar varias líneas';
  await page.route('**/activity/page', route => route.fulfill({json: {items: [{id: 'event', occurred_at: Date.now(), display_name: 'Ana Martínez', user_name: 'admin', action: 'CREATE', entityDetails: [{type: 'Product', id, label, route: `/products/${id}/view`}]}], hasMore: false}}));
  await page.route('**/product/' + id, route => route.fulfill({json: {id, fid: 'PROD-98', name: 'Gasolina 98'}}));
  await page.setViewportSize({width: 390, height: 800});
  await page.goto('/#/trace?start=2026-09-01&end=2026-09-18&search=Gasolina&limit=10');
  await expect(page.locator('tbody')).toContainText('Ana Martínez');
  await expect(page.locator('tbody')).not.toContainText('admin');
  const link = page.getByRole('link', {name: label});
  await expect(link).toHaveCSS('white-space', 'pre-wrap');
  await expect(link).not.toHaveAttribute('title');
  await expect(page.locator('.activity-entities .cell-clamp')).toHaveCount(0);
  await link.click();
  await expect(page).toHaveURL(/products.*view.*returnTo/);
  await page.getByRole('link', {name: 'Volver al registro de seguimiento'}).click();
  await expect(page.locator('input[type=date]').first()).toHaveValue('2026-09-01');
  await expect(page.locator('input[type=date]').last()).toHaveValue('2026-09-18');
  await expect(page.getByLabel('Buscar por usuario, acción o entidad…', {exact: true})).toHaveValue('Gasolina');
  await expect(page.locator('tbody')).toContainText(label);
});

test('Google quota errors disable further requests and explain the daily limit', async ({page}) => {
  await workspace(page);
  await page.route('**/configuration/maps', route => route.fulfill({json: {google: true, bing: ''}}));
  let requests = 0;
  await page.route('**/maps/google/reserve', route => { requests++; return route.fulfill({status: 429, json: {error: 'MAP_QUOTA_EXCEEDED', enabled: true, requests: 300, limit: 300, remaining: 0}}); });
  await page.goto('/#/locations/new');
  await page.getByRole('button', {name: 'Buscar', exact: true}).first().click();
  const dialog = page.locator('app-find-location');
  await expect(dialog.getByRole('alert')).toContainText('límite diario');
  await dialog.locator('#location-query').fill('Barcelona');
  await expect(dialog.getByRole('button', {name: 'Buscar', exact: true})).toBeDisabled();
  await expect(dialog).not.toContainText('Interactive Google map');
  expect(requests).toBe(1);
});

for (const path of ['terminals/new', 'bases/new']) {
  test(`shared location selector works in ${path} and centers on the user`, async ({page, context}) => {
    await context.grantPermissions(['geolocation']); await context.setGeolocation({latitude: 42.5, longitude: 1.52});
    await workspace(page);
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.route('**/configuration/maps', route => route.fulfill({json: {google: true, bing: ''}}));
    await page.addInitScript(() => { (window as any).googleTestResult = {lat: 42.51, lng: 1.53, address: 'Andorra la Vella'}; });
    await page.goto('/#/' + path);
    await page.getByRole('button', {name: 'Buscar ubicación'}).click();
    await expect.poll(() => page.evaluate(() => (window as any).mapCenters?.length || 0)).toBeGreaterThan(0);
    expect(await page.evaluate(() => (window as any).mapCenters[0])).toEqual({lat: 42.5, lng: 1.52});
    const dialog = page.locator('app-find-location');
    await dialog.locator('#location-query').fill('Andorra');
    await dialog.getByRole('button', {name: 'Buscar', exact: true}).click();
    await expect(dialog).toContainText('Andorra la Vella');
    await dialog.getByRole('button', {name: 'Confirmar'}).click();
    await expect(page.locator('#latitude')).toHaveValue('42.51');
    await expect(page.locator('#longitude')).toHaveValue('1.53');
    expect(errors).toEqual([]);
  });
}

test('Google authorization failure explains the required API configuration', async ({page}) => {
  await workspace(page);
  await page.route('**/configuration/maps', route => route.fulfill({json: {google: true, bing: ''}}));
  await page.route('https://maps.googleapis.com/maps/api/js**', route => route.fulfill({contentType: 'application/javascript', body: 'window.gm_authFailure();'}));
  await page.goto('/#/terminals/new');
  await page.getByRole('button', {name: 'Buscar ubicación'}).click();
  await expect(page.locator('app-find-location [role="alert"]')).toContainText('Maps JavaScript API');
});

test('base relationships wrap long labels and preserve filters after empty results', async ({page}) => {
  await page.setViewportSize({width: 390, height: 800});
  await workspace(page);
  const longName = 'Ubicación con un nombre suficientemente largo para ocupar varias líneas sin superponer los siguientes registros';
  await page.route('**/bases/base-1', route => route.fulfill({json: {id: 'base-1', name: 'Base Andorra', latitude: 42.5, longitude: 1.5}}));
  await page.route('**/locationForBase/**', route => route.fulfill({json: [{id: 'loc-1', name: longName}, {id: 'loc-2', name: 'Segunda ubicación'}]}));
  await page.route('**/userForBase/**', route => route.fulfill({json: [{id: 'user-1', name: 'Ana', surname: 'Martínez de la Torre', active: true}]}));
  await page.goto('/#/bases/base-1/view');
  await expect(page.locator('#locations button')).toHaveCount(2);
  const rows = page.locator('#locations .cisvia-list-row');
  const first = await rows.first().boundingBox(), second = await rows.last().boundingBox();
  expect(first.y + first.height).toBeLessThanOrEqual(second.y + 1);
  await expect(page.locator('#users')).toContainText('Ana Martínez de la Torre');
  const filter = page.getByPlaceholder('Buscar por código, nombre o descripción…').first();
  await filter.fill('sin coincidencias'); await filter.press('Enter');
  await expect(page.locator('#locations button')).toHaveCount(0);
  await expect(filter).toBeVisible();
  await filter.fill(''); await filter.press('Enter');
  await expect(page.locator('#locations button')).toHaveCount(2);
});

test('provider terminal creation uses the shared picker inside nested dialogs', async ({page}) => {
  await workspace(page);
  await page.route('**/configuration/maps', route => route.fulfill({json: {google: true, bing: ''}}));
  await page.addInitScript(() => { (window as any).googleTestResult = {lat: 42.51, lng: 1.53, address: 'Terminal Andorra'}; });
  await page.goto('/#/providers/new');
  await page.locator('button').filter({has: page.locator('.fa-plus-square')}).first().click();
  const terminal = page.locator('app-add-terminal');
  await expect(terminal).toBeVisible();
  await terminal.getByRole('button', {name: 'Buscar ubicación'}).click();
  const picker = page.locator('app-find-location');
  await picker.locator('#location-query').fill('Andorra');
  await picker.getByRole('button', {name: 'Buscar', exact: true}).click();
  await expect(picker).toContainText('Terminal Andorra');
  await picker.getByRole('button', {name: 'Confirmar'}).click();
  await expect(terminal.locator('#address')).toHaveValue('Terminal Andorra');
  await terminal.getByRole('button', {name: 'Confirmar'}).click();
  await expect(page.locator('#terminals')).toContainText('Terminal Andorra');
});
