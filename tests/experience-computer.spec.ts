import { test, expect } from '@playwright/test';

test('3D objects respond to clicks and cursor movement without an iframe', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const host = page.locator('.computer-canvas');
  await host.scrollIntoViewIfNeeded();
  await expect(host).toHaveAttribute('data-ready', 'true');
  await expect(host.locator('canvas')).toBeVisible();
  await expect(page.locator('#experience iframe')).toHaveCount(0);
  await expect(host).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  const bounds = (await host.boundingBox())!;
  const click = (x: number, y: number) => page.mouse.click(bounds.x + bounds.width * x, bounds.y + bounds.height * y);
  await click(.52, .35);
  await expect(host).toHaveAttribute('data-expression', '1');
  await click(.23, .30);
  await expect(host).toHaveAttribute('data-lamp', 'off');
  await click(.37, .71);
  await expect(host).toHaveAttribute('data-expression', '2');
  await expect(page.locator('.computer-controls')).toHaveCount(0);
  await page.mouse.move(bounds.x + 30, bounds.y + 30);
  await page.waitForTimeout(300);
  const left = await host.screenshot();
  await page.mouse.move(bounds.x + bounds.width - 30, bounds.y + 30);
  await page.waitForTimeout(300);
  expect((await host.screenshot()).equals(left)).toBe(false);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width * .6, bounds.y + 30, { steps: 8 });
  await page.mouse.up();

});

test('touch controls work with reduced motion and preserve page scrolling', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173');
  const host = page.locator('.computer-canvas');
  await host.scrollIntoViewIfNeeded();
  await expect(host).toHaveAttribute('data-ready', 'true');
  await expect(host.locator('canvas')).toHaveCSS('touch-action', 'pan-y');
  const bounds = (await host.boundingBox())!;
  await page.touchscreen.tap(bounds.x + bounds.width * .52, bounds.y + bounds.height * .35);
  await expect(host).toHaveAttribute('data-expression', '1');
  await page.touchscreen.tap(bounds.x + bounds.width * .23, bounds.y + bounds.height * .30);
  await expect(host).toHaveAttribute('data-lamp', 'off');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('#collab').scrollIntoViewIfNeeded();
  await expect(page.locator('#collab')).toBeInViewport();
  await context.close();
});
