import { expect, test } from './fixtures';

const paths = [
  '/',
  '/about',
  '/projects',
  '/projects/safezone',
  '/projects/this-website',
  '/experience',
  '/skills',
  '/github',
  '/terminal',
  '/resume',
  '/contact',
  '/settings',
];

for (const path of paths) {
  test(`${path} loads cleanly with no sideways scrolling`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
    const { page: overflow, inner } = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      inner: [...document.querySelectorAll<HTMLElement>('.window-body .scroll-area')]
        .filter((node) => node.scrollWidth > node.clientWidth + 1)
        .map((node) => node.className),
    }));
    expect(overflow).toBeLessThanOrEqual(0);
    expect(inner).toEqual([]);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('pages have their own metadata, and working preview images', async ({ page, request }) => {
  await page.goto('/projects/safezone');
  await expect(page).toHaveTitle('SafeZone | Sukhad Sahay');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    'https://www.sukhad.online/projects/safezone',
  );
  const image = await page.locator('meta[property="og:image"]').first().getAttribute('content');
  expect((await request.get(new URL(image!).pathname)).status()).toBe(200);
});

test('an unknown address shows the 404 page', async ({ page, problems }) => {
  const response = await page.goto('/nothing-here');
  expect(response?.status()).toBe(404);
  await page.getByRole('link', { name: 'Go to the desktop' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Sukhad Sahay' })).toBeVisible();
  problems.length = 0; // The 404 itself is expected.
});

test('content is readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto('/projects/safezone');
  await expect(page.getByRole('heading', { name: 'SafeZone' })).toBeVisible();
  await context.close();
});

test('the welcome screen plays once and gets out of the way', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.welcome')).toBeVisible();
  await expect(page.locator('.welcome')).toBeHidden({ timeout: 4000 });
  await page.reload();
  await expect(page.locator('.welcome')).toBeHidden({ timeout: 300 });
  await context.close();
});

test('reduced motion skips the welcome screen and window animation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.welcome')).toBeHidden({ timeout: 300 });
  await context.close();
});

test('the resume prints on its own', async ({ page }) => {
  await page.goto('/resume');
  await page.emulateMedia({ media: 'print' });
  await expect(page.getByRole('article')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Print' })).toBeHidden();
  await expect(page.locator('#home')).toBeHidden();
});
