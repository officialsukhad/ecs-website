import { expect, test as base, type Page } from '@playwright/test';

/** Fails any test during which the page logs an error, throws, or requests something missing. */
export const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') problems.push(message.text());
      });
      page.on('pageerror', (error) => problems.push(error.message));
      page.on('response', (response) => {
        if (response.status() >= 400) problems.push(`${response.status()} ${response.url()}`);
      });
      await page.addInitScript(() => sessionStorage.setItem('welcomed', '1'));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const appWindow = (page: Page, name: string) => page.getByRole('dialog', { name, exact: true });
export const dock = (page: Page) => page.getByRole('navigation', { name: 'Dock' });

/** The window's box once its animations have finished. */
export async function settledBox(page: Page, app: string) {
  const target = page.locator(`[data-app="${app}"]`);
  await target.evaluate(async (node) => {
    const frame = () => new Promise(requestAnimationFrame);
    let previous = '';
    for (let still = 0; still < 4;) {
      await frame();
      const running = node
        .getAnimations({ subtree: true })
        .filter((animation) => animation.effect?.getTiming().iterations !== Infinity);
      await Promise.allSettled(running.map((animation) => animation.finished));
      const box = JSON.stringify(node.getBoundingClientRect());
      still = running.length === 0 && box === previous ? still + 1 : 0;
      previous = box;
    }
  });
  return (await target.boundingBox())!;
}
