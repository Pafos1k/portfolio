import { test, expect, type Page } from '@playwright/test';

const animated = [
  '.badge-entry-motion', '.badge-scroll-rig', '.daily-toolbox',
  '.badge-role-reveal', '.badge-college-reveal', '.dash-location',
  '.dash-tech', '.dash-music', '.badge-statement-reveal', '.badge-information',
];
async function snapshot(page: Page) {
  return page.evaluate(selectors => ({
    scroll: scrollY,
    active: document.querySelector<HTMLElement>('.interactive-badge-scene')!.dataset.active,
    styles: selectors.map(selector => {
      const style = getComputedStyle(document.querySelector(selector)!);
      return { opacity: style.opacity, visibility: style.visibility, transform: style.transform };
    }),
  }), animated);
}
async function seek(page: Page, position: number) {
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), position);
  // Allow the native scroll event and GSAP render, not an entrance timer.
  await page.waitForTimeout(150);
  return snapshot(page);
}

for (const [width, height] of [[1440, 800], [1536, 1024]]) {
  test(`About is reversible and restores scroll state at ${width}×${height}`, async ({ page }) => {
    test.setTimeout(60000);
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(500);
    const start = await page.locator('.cloud-bridge').evaluate(el => el.getBoundingClientRect().top + scrollY);
    const position = (progress: number) => Math.round(start + height * 3.6 * progress);
    // The badge now completes its entrance on its own clock before content seeks.
    await seek(page, Math.ceil(start) + 2);
    await page.waitForTimeout(900);
    const checkpoints = [.04, .08, .18, .26, .4, .55, .75, .98, 1.05];
    const states = new Map<number, Awaited<ReturnType<typeof snapshot>>>();
    for (const progress of checkpoints) states.set(progress, await seek(page, position(progress)));
    // No other content during the badge drop; all cards stay visible after reveal.
    for (const index of [2, 3, 4, 5, 6, 7, 8]) expect(states.get(.04)!.styles[index].opacity).toBe('0');
    for (const index of [2, 3, 4, 5, 6, 7, 8]) expect(states.get(.75)!.styles[index].opacity).toBe('1');
    for (const progress of [...checkpoints].reverse()) {
      expect(await seek(page, position(progress))).toEqual(states.get(progress));
    }
    // Change direction during both entrance phases.
    for (const progress of [.04, .08, .04, .4, .55, .4]) {
      expect(await seek(page, position(progress))).toEqual(states.get(progress));
    }
    for (const progress of [.04, .75, .98, 1.05]) {
      await seek(page, position(progress));
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      await expect.poll(() => snapshot(page)).toEqual(states.get(progress));
    }
    // Reload in Projects, then return through the complete About sequence.
    await seek(page, position(1.5));
    await page.reload();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(position(1.5));
    for (const progress of [.75, .4, .04]) {
      expect(await seek(page, position(progress))).toEqual(states.get(progress));
    }
    await seek(page, 0);
    await expect(page.locator('.interactive-badge-scene')).toHaveAttribute('data-active', 'false');
    await expect(page.locator('.pastel-hero')).toBeInViewport();
  });
}


test('badge finishes dropping when scrolling stops and reverses across its threshold', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await page.waitForTimeout(800);
  const start = await page.locator('.cloud-bridge').evaluate(el => el.getBoundingClientRect().top + scrollY);
  const entry = page.locator('.badge-entry-motion');
  await seek(page, Math.ceil(start) + 3);
  const falling = await entry.evaluate(el => getComputedStyle(el).transform);
  await expect(page.locator('.daily-toolbox')).toHaveCSS('opacity', '0');
  await page.waitForTimeout(850);
  await expect(entry).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  expect(falling).not.toBe('matrix(1, 0, 0, 1, 0, 0)');
  expect(await page.evaluate(() => scrollY)).toBe(Math.ceil(start) + 3);
  await seek(page, Math.floor(start) - 4);
  await page.waitForTimeout(850);
  await expect(page.locator('.interactive-badge-scene')).toHaveAttribute('data-active', 'false');
  await seek(page, Math.ceil(start) + 3);
  await page.waitForTimeout(850);
  await expect(entry).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  // Reversing again during the timed fall must not leave competing animations.
  await seek(page, Math.floor(start) - 4);
  await page.waitForTimeout(850);
  await seek(page, Math.ceil(start) + 3);
  await seek(page, Math.floor(start) - 4);
  await seek(page, Math.ceil(start) + 3);
  await page.waitForTimeout(850);
  await expect(entry).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});
