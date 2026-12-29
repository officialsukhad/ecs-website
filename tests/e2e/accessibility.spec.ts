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
