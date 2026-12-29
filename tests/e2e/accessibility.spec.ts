import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';

const paths = [
  '/',
  '/about',
  '/projects',
  '/projects/safezone',
  '/experience',
  '/skills',
  '/github',
  '/terminal',
  '/resume',
  '/contact',
  '/settings',
];

for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of paths) {
    test(`${path} has no detectable accessibility problems in ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path, { waitUntil: 'networkidle' });
      const builder = new AxeBuilder({ page });
      // Behind an open window, links are partly covered by design. The home screen has its own test.
      if (path !== '/') builder.exclude('#home');
      // The window buttons keep the usual desktop spacing, which is tighter than the 24px target rule.
      // The rule allows that because the Window menu offers the same three actions at full size.
      builder.exclude('.traffic');
      const { violations } = await builder
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        violations.map(
          ({ id, nodes }) =>
            `${id}: ${nodes.map(({ target, failureSummary }) => `${target} ${failureSummary}`).join(' | ')}`,
        ),
      ).toEqual([]);
    });
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`Control Center and Launchpad have no detectable problems in ${colorScheme}`, async ({
    page,
  }, info) => {
    test.skip(info.project.name === 'mobile', 'Phones use the home screen instead.');
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    for (const [button, panel] of [
      ['Control Center', '[role="group"][aria-label="Control Center"]'],
      ['Launchpad', '.launchpad'],
    ] as const) {
      await page.getByRole('button', { name: button }).click();
      await expect(page.locator(panel)).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).include(panel).analyze();
      expect(violations.map(({ id }) => id)).toEqual([]);
      await page.keyboard.press('Escape');
    }
  });
}
