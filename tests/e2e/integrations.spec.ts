import { expect, test } from './fixtures';

const DEGRADED = 'http://127.0.0.1:3101';
const message = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  message: 'I would like to talk about a project.',
};

test('GitHub shows live repositories, filters and sorts them', async ({ page }) => {
  await page.goto('/github');
  const repositories = page.getByRole('main').getByRole('listitem').getByRole('heading', { level: 3 });
  await expect(repositories).toHaveText(['safezone', 'CPP', 'flappy-bird']);
  await expect(page.getByText('Pushed to main')).toBeVisible();
  await expect(page.getByText(/saved copy/)).toHaveCount(0);
  await page.getByLabel('Sort by').selectOption('name');
  await expect(repositories.first()).toHaveText('CPP');
  await page.getByLabel('Search repositories').fill('python');
  await expect(repositories).toHaveText(['flappy-bird']);
  await page.getByLabel('Search repositories').fill('zzz');
  await expect(page.getByText('No repositories match “zzz”.')).toBeVisible();
});

test('GitHub falls back to a saved copy and says so', async ({ page }) => {
  await page.goto(`${DEGRADED}/github`);
  await expect(page.getByText(/this is a saved copy from/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'safezone', exact: true })).toBeVisible();
});

test('GitHub recovers when the visitor is offline', async ({ page, problems }) => {
  await page.route('**/api/github', (route) => route.abort());
  await page.goto('/github');
  await expect(page.getByText('Couldn’t load repositories')).toBeVisible();
  await page.unroute('**/api/github');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Pushed to main')).toBeVisible();
  problems.length = 0; // The aborted request is logged by the browser.
});

test('the contact form validates, then sends', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'X-Forwarded-For': '203.0.113.1' });
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('Enter your name.')).toBeVisible();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await page.getByLabel('Your name').fill(message.name);
  await page.getByLabel('Your email').fill(message.email);
  await page.getByLabel('Message', { exact: true }).fill(message.message);
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible();
});

test('a failed delivery keeps the message and says what to do', async ({ page, problems }) => {
  await page.setExtraHTTPHeaders({ 'X-Forwarded-For': '203.0.113.2' });
  await page.goto('/contact');
  await page.getByLabel('Your name').fill(message.name);
  await page.getByLabel('Your email').fill(message.email);
  await page.getByLabel('Message', { exact: true }).fill('Please bounce this message.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/could not be delivered/)).toBeVisible();
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('Please bounce this message.');
  problems.length = 0; // The 502 is expected.
});

test('without email configuration there is no form, only a mail link', async ({ page }) => {
  await page.goto(`${DEGRADED}/contact`);
  await expect(page.getByRole('link', { name: 'Write an email' })).toHaveAttribute(
    'href',
    'mailto:me@sukhad.online',
  );
  await expect(page.locator('form')).toHaveCount(0);
});

test('health, robots and sitemap answer for their environment', async ({ request }) => {
  expect(await (await request.get('/api/health')).json()).toMatchObject({
    status: 'ok',
    environment: 'production',
    commit: 'abcdef1',
  });
  expect(await (await request.get('/robots.txt')).text()).toContain(
    'Sitemap: https://www.sukhad.online/sitemap.xml',
  );
  expect(await (await request.get(`${DEGRADED}/robots.txt`)).text()).toContain('Disallow: /\n');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('https://www.sukhad.online/projects/safezone');
  expect(sitemap).not.toContain('/settings');
});

test('security headers are present', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['x-powered-by']).toBeUndefined();
});
