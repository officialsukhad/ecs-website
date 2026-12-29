import { expect, test } from './fixtures';

const tabs = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Main' });

test('apps open full screen and the back button returns home', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Dock' })).toBeHidden();
  await page.getByRole('navigation', { name: 'Apps' }).getByRole('link', { name: 'Skills' }).tap();
  const skills = page.locator('[data-app="skills"]');
  await expect(skills).toBeVisible();
  const box = (await skills.boundingBox())!;
  expect([box.x, box.y, box.width]).toEqual([0, 0, page.viewportSize()!.width]);
  await expect(page).toHaveURL('/skills');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(skills).toBeHidden();
});

test('the bottom bar switches between apps, one at a time', async ({ page }) => {
  await page.goto('/');
  for (const name of ['About', 'Projects', 'Resume', 'Contact']) {
    await tabs(page).getByRole('link', { name }).tap();
    await expect(page.locator(`[data-app="${name.toLowerCase()}"]`)).toBeVisible();
    await expect(page.locator('.window:visible')).toHaveCount(1);
  }
  await tabs(page).getByRole('button', { name: 'Home' }).tap();
  await expect(page.locator('.window:visible')).toHaveCount(0);
});

test('a project opens and its back link returns to the list', async ({ page }) => {
  await page.goto('/projects');
  await page.getByRole('link', { name: /GobbleSMP/ }).tap();
  await expect(page).toHaveURL('/projects/gobblesmp');
  await page.getByRole('button', { name: 'All projects' }).tap();
  await expect(page).toHaveURL('/projects');
});

test('the terminal works with taps and typing', async ({ page }) => {
  await page.goto('/terminal');
  await page.getByRole('button', { name: 'contact', exact: true }).tap();
  await expect(page.getByRole('log')).toContainText('me@sukhad.online');
  await page.getByLabel('Terminal command').fill('date');
  await page.getByLabel('Terminal command').press('Enter');
  await expect(page.getByRole('log')).toContainText(String(new Date().getFullYear()));
});

test('controls are large enough to tap and inputs do not trigger zoom', async ({ page }) => {
  for (const path of ['/', '/projects', '/contact', '/terminal']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const small = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLElement>(
          'button, a.button, nav a, input:not([tabindex="-1"]), select, textarea',
        ),
      ]
        .filter((node) => node.checkVisibility({ visibilityProperty: true }) && !node.closest('[inert]'))
        .map((node) => ({ node, box: node.getBoundingClientRect() }))
        .filter(({ node, box }) => {
          if (node.matches('input, textarea, select'))
            return parseFloat(getComputedStyle(node).fontSize) < 16;
          return box.width > 1 && (box.height < 40 || box.width < 40);
        })
        .map(
          ({ node, box }) =>
            `${node.textContent || node.ariaLabel} ${Math.round(box.width)}x${Math.round(box.height)}`,
        ),
    );
    expect(small, path).toEqual([]);
  }
});

test('sideways phones get the same full-screen layout', async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.goto('/projects');
  await expect(page.getByRole('navigation', { name: 'Dock' })).toBeHidden();
  expect((await page.locator('[data-app="projects"]').boundingBox())!.width).toBe(844);
});
