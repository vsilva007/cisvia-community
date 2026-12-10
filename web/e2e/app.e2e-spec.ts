import {expect, test} from '@playwright/test';

test('Cisvia loads and redirects unauthenticated visitors to login', async ({page}) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle('Cisvia Web');
  await expect(page).toHaveURL(/#\/login/);
  await expect(page.locator('input[formControlName="username"]')).toBeVisible();
  await expect(page.locator('input[formControlName="password"]')).toBeVisible();
  await expect(page.getByRole('img', {name: 'Cisvia'})).toBeVisible();
  expect(errors).toEqual([]);
});

test('login validates required credentials without calling the backend', async ({page}) => {
  const loginRequests: string[] = [];
  page.on('request', request => {
    if (request.method() === 'POST' && request.url().includes('/login')) loginRequests.push(request.url());
  });
  await page.goto('/#/login');
  await page.getByRole('button', {name: 'Entrar'}).click();
  await expect(page.locator('input[formControlName="username"]')).toHaveClass(/parsley-error/);
  await expect(page.locator('input[formControlName="password"]')).toHaveClass(/parsley-error/);
  expect(loginRequests).toEqual([]);
});

for (const storedSession of ['undefined', '{}', '{"user":{"id":"old-user"}}']) {
  test(`recovers an invalid saved session: ${storedSession}`, async ({page}) => {
    await page.addInitScript(value => localStorage.setItem('currentUser', value), storedSession);
    await page.goto('/', {waitUntil: 'domcontentloaded'});
    await expect(page.locator('input[formControlName="username"]')).toBeVisible();
    await expect(page.locator('#preloader')).toBeHidden();
    expect(await page.evaluate(() => localStorage.getItem('currentUser'))).toBeNull();
  });
}

test('login starts even when external map, font and icon services never respond', async ({page}) => {
  await page.route(/https:\/\/(www\.bing\.com|maps\.googleapis\.com|fonts\.googleapis\.com|use\.fontawesome\.com)\//,
    () => new Promise<void>(() => {}));
  await page.goto('/', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('input[formControlName="username"]')).toBeVisible();
  await expect(page.locator('#preloader')).toBeHidden();
});

test('a failed map request shows a local error without blocking the app', async ({page}) => {
  await page.addInitScript(() => localStorage.setItem('currentUser', JSON.stringify({user: {
    id: 'test-user', name: 'Test', surname: 'User', basesList: [],
    role: {permissions: [{name: 'administrator'}]}
  }})));
  await page.route('https://www.bing.com/api/maps/**', route => route.abort());
  await page.goto('/#/map', {waitUntil: 'domcontentloaded'});
  await expect(page.locator('app-map [role="alert"]')).toBeVisible();
  await expect(page.locator('#preloader')).toBeHidden();
});
