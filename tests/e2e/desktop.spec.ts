import { appWindow, dock, expect, settledBox, test } from './fixtures';

test('every desktop icon opens its app and updates the address', async ({ page }) => {
  await page.goto('/');
  const icons = page.getByRole('navigation', { name: 'Apps' }).getByRole('link');
  await expect(icons).toHaveCount(8);
  for (const [name, title, path] of [
    ['About', 'About me', '/about'],
    ['Projects', 'Projects', '/projects'],
    ['Experience', 'Experience', '/experience'],
    ['Skills', 'Skills', '/skills'],
    ['GitHub', 'GitHub', '/github'],
    ['Terminal', 'Terminal', '/terminal'],
    ['Resume', 'Resume', '/resume'],
    ['Contact', 'Contact', '/contact'],
  ] as const) {
    await icons.filter({ hasText: name }).click();
    await expect(appWindow(page, title)).toBeVisible();
    await expect(page).toHaveURL(path);
    await expect(page).toHaveTitle(`${title} | Sukhad Sahay`);
    await page.getByRole('button', { name: `Close ${name}` }).click();
    await expect(appWindow(page, title)).toHaveCount(0);
    await expect(page).toHaveURL('/');
  }
});

test('windows minimise to the Dock and come back with their state', async ({ page }) => {
  await page.goto('/terminal');
  await page.getByLabel('Terminal command').fill('whoami');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('log')).toContainText('visitor');
  const before = await settledBox(page, 'terminal');
  await page.getByRole('button', { name: 'Minimize Terminal' }).click();
  await expect(page.locator('[data-app="terminal"]')).toHaveAttribute('data-minimized', 'true');
  await expect(page.locator('[data-app="terminal"] .window-frame')).toHaveCSS('opacity', '0');
  await dock(page)
    .getByRole('link', { name: /Terminal/ })
    .click();
  await expect(page.locator('[data-app="terminal"] .window-frame')).toHaveCSS('opacity', '1');
  await expect(page.getByRole('log')).toContainText('For the person who built it');
  expect(await settledBox(page, 'terminal')).toEqual(before);
});

test('windows maximise and restore', async ({ page }) => {
  await page.goto('/skills');
  const before = await settledBox(page, 'skills');
  await page.getByRole('button', { name: 'Maximize Skills' }).click();
  expect((await settledBox(page, 'skills')).width).toBeGreaterThan(1400);
  await page.getByRole('button', { name: 'Restore Skills' }).click();
  expect(await settledBox(page, 'skills')).toEqual(before);
});

test('windows can be dragged but never lost', async ({ page }) => {
  await page.goto('/about');
  const start = await settledBox(page, 'about');
  const grab = { x: start.x + start.width / 2, y: start.y + 20 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x + 120, grab.y + 60, { steps: 5 });
  await page.mouse.up();
  const moved = await settledBox(page, 'about');
  expect(moved.x).toBeCloseTo(start.x + 120, 0);
  expect(moved.y).toBeCloseTo(start.y + 60, 0);

  await page.mouse.move(moved.x + 400, moved.y + 20);
  await page.mouse.down();
  await page.mouse.move(700, 895, { steps: 5 });
  await page.mouse.up();
  const low = await settledBox(page, 'about');
  expect(low.y).toBeLessThanOrEqual(900 - 92 - 44);
});

test('dragging to an edge tiles the window, and dragging away restores its size', async ({ page }) => {
  await page.goto('/about');
  const start = await settledBox(page, 'about');
  await page.mouse.move(start.x + 300, start.y + 20);
  await page.mouse.down();
  await page.mouse.move(2, 400, { steps: 8 });
  await expect(page.locator('.snap-preview')).toBeVisible();
  await page.mouse.up();
  const tiled = await settledBox(page, 'about');
  expect(tiled.x).toBe(8);
  expect(tiled.width).toBeCloseTo(708, 0);

  await page.mouse.move(tiled.x + 300, tiled.y + 20);
  await page.mouse.down();
  await page.mouse.move(700, 300, { steps: 8 });
  await page.mouse.up();
  expect((await settledBox(page, 'about')).width).toBe(start.width);
});

test('windows resize from a corner and stop at a minimum', async ({ page }) => {
  await page.goto('/about');
  const start = await settledBox(page, 'about');
  const corner = { x: start.x + start.width, y: start.y + start.height };
  await page.mouse.move(corner.x, corner.y);
  await page.mouse.down();
  await page.mouse.move(corner.x - 100, corner.y - 80, { steps: 4 });
  await page.mouse.up();
  const smaller = await settledBox(page, 'about');
  expect(smaller.width).toBeCloseTo(start.width - 100, 0);
  expect(smaller.height).toBeCloseTo(start.height - 80, 0);
  await page.mouse.move(smaller.x + smaller.width, smaller.y + smaller.height);
  await page.mouse.down();
  await page.mouse.move(0, 0, { steps: 4 });
  await page.mouse.up();
  expect((await settledBox(page, 'about')).width).toBe(420);
});

test('clicking a window behind brings it to the front', async ({ page }) => {
  await page.goto('/projects');
  await settledBox(page, 'projects');
  await dock(page)
    .getByRole('link', { name: /Settings/ })
    .click();
  const settings = page.locator('[data-app="settings"]');
  const projects = page.locator('[data-app="projects"]');
  await expect(settings).toHaveAttribute('data-active', 'true');
  const box = await settledBox(page, 'projects');
  await page.mouse.click(box.x + 200, box.y + 20);
  await expect(projects).toHaveAttribute('data-active', 'true');
  const z = (locator: typeof projects) => locator.evaluate((node) => Number(getComputedStyle(node).zIndex));
  expect(await z(projects)).toBeGreaterThan(await z(settings));
});

test('no more than four windows stay open at once', async ({ page }) => {
  await page.goto('/');
  for (const name of ['About', 'Projects', 'Experience', 'Skills', 'GitHub']) {
    await dock(page)
      .getByRole('link', { name: new RegExp(`^${name}`) })
      .click();
  }
  await expect(page.locator('.window[data-minimized="false"]')).toHaveCount(4);
  await expect(page.locator('[data-app="about"]')).toHaveAttribute('data-minimized', 'true');
});

test('the Dock magnifies under the pointer', async ({ page }) => {
  await page.goto('/');
  const icon = dock(page).getByRole('link', { name: /GitHub/ });
  const rest = (await icon.boundingBox())!;
  await page.mouse.move(rest.x + rest.width / 2, rest.y + rest.height / 2, { steps: 4 });
  await expect.poll(async () => (await icon.boundingBox())!.width).toBeGreaterThan(70);
  await page.mouse.move(400, 300);
  await expect.poll(async () => Math.round((await icon.boundingBox())!.width)).toBe(52);
});

test('the Window menu tiles by keyboard', async ({ page }) => {
  await page.goto('/about');
  await page.getByRole('button', { name: 'Window', exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('t');
  await page.keyboard.press('Enter');
  expect((await settledBox(page, 'about')).x).toBe(8);
});

test('search finds a project and opens it', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: /Search/ }).fill('safez');
  await expect(page.getByRole('option').first()).toContainText('SafeZone');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/projects/safezone');
  await expect(page.getByRole('heading', { name: 'SafeZone' })).toBeVisible();
  await page.keyboard.press('Control+k');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('combobox')).toHaveCount(0);
});

test('search can be reopened while it is still closing', async ({ page }) => {
  await page.goto('/');
  // Slow the page down so the closing animation is certain to be interrupted.
  const session = await page.context().newCDPSession(page);
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox').fill('safez');
  await session.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.keyboard.press('Enter');
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('combobox')).toHaveCount(1);
  await expect(page.getByRole('combobox')).toBeFocused();
  await expect(page.getByRole('combobox')).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('combobox')).toHaveCount(0);
});

test('the theme choice survives a reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Control Center' }).click();
  await page.getByRole('switch', { name: 'Dark Mode' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'night');
});

test('the terminal opens apps, remembers history and completes', async ({ page }) => {
  await page.goto('/terminal');
  const prompt = page.getByLabel('Terminal command');
  await expect(prompt).toBeFocused();
  await prompt.fill('proj');
  await prompt.press('Tab');
  await expect(prompt).toHaveValue('projects ');
  await prompt.fill('github');
  await prompt.press('Enter');
  await expect(page.getByRole('log')).toContainText('42 stars');
  await prompt.press('ArrowUp');
  await expect(prompt).toHaveValue('github');
  await prompt.fill('open skills');
  await prompt.press('Enter');
  await expect(appWindow(page, 'Skills')).toBeVisible();
  await expect(page).toHaveURL('/skills');
});

test('Launchpad finds and opens an app, and closes with Escape', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Launchpad' });
  const launchpad = page.getByRole('dialog', { name: 'Launchpad' });
  await toggle.click();
  await expect(launchpad.getByRole('link')).toHaveCount(9);
  await page.keyboard.press('Escape');
  await expect(launchpad).toHaveCount(0);
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByRole('textbox', { name: 'Search apps' }).fill('ter');
  await page.keyboard.press('Enter');
  await expect(launchpad).toHaveCount(0);
  await expect(appWindow(page, 'Terminal')).toBeVisible();
});

test('a right click on the desktop changes the wallpaper, and it is remembered', async ({ page }) => {
  await page.goto('/');
  await page.mouse.click(700, 300, { button: 'right' });
  await page.getByRole('menuitem', { name: 'Change Wallpaper' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-wallpaper', 'terraces');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-wallpaper', 'terraces');
});

test('a project keeps the sidebar, and its toolbar button goes back', async ({ page }) => {
  await page.goto('/projects/safezone');
  await expect(page.getByRole('button', { name: /^Python/ })).toBeVisible();
  await page.getByRole('button', { name: 'All projects', exact: true }).click();
  await expect(page).toHaveURL('/projects');
});
