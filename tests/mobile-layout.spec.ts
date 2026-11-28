import { test, expect } from '@playwright/test';

for (const [width, height] of [[375, 667], [393, 852], [430, 932], [360, 800], [412, 915], [768, 1024], [852, 393]]) {
  test(`mobile content and navigation remain accessible at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('navigation', { name: 'Main navigation' }).getByText('ABOUT', { exact: true }).click();
    const about = await page.locator('#about').evaluate(e => e.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), about);
    await expect(page.locator('.badge-entry-motion')).toHaveCSS('opacity', '1');
    // Every detail is available through ordinary page scrolling, without an overlay.
    for (const selector of ['.dash-education', '.dash-location', '.dash-tech', '.dash-music']) {
      await page.locator(selector).evaluate(e => scrollTo({ top: e.getBoundingClientRect().top + scrollY - 40, behavior: 'instant' }));
      await expect(page.locator(selector)).toBeVisible();
      await expect(page.locator(selector === '.dash-education' ? '.dash-college' : selector)).toHaveCSS('opacity', '1');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
    await page.locator('.dash-location').scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: 'FROM', exact: true }).click();
    await expect(page.getByRole('tab', { name: 'FROM', exact: true })).toHaveAttribute('aria-selected', 'true');
    await page.evaluate(y => scrollTo({ top: y + 40, behavior: 'instant' }), about);
    await page.reload();
    await expect(page.locator('.badge-entry-motion')).toHaveCSS('opacity', '1');
  });
}

test('reduced motion exposes all project pages and mobile details', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#projects')).toHaveClass(/lp-flat/);
  await expect(page.locator('.lp-track > .lp-panel')).toHaveCount(10);
  await page.locator('.dash-tech').scrollIntoViewIfNeeded();
  await expect(page.locator('.dash-tech')).toHaveCSS('opacity', '1');
});
