import { test, expect } from '@playwright/test';
for (const width of [1440, 393]) {
  test(`Experience integrates with the cloud scene at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForTimeout(1000);
    await page.locator('#experience').evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY));
    await expect(page.locator('.career-row').last()).toHaveCSS('opacity', '1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect(page.locator('.portfolio-cloud-paint')).toHaveCount(1);
    expect(await page.evaluate(() => {
      const projects = document.querySelector('#projects')!;
      const career = document.querySelector('#experience')!;
      const footer = document.querySelector('#collab')!;
      return projects.closest('.portfolio-cloud-scene') === career.closest('.portfolio-cloud-scene') && projects.getBoundingClientRect().bottom <= career.getBoundingClientRect().top + 1 && career.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top + 1;
    })).toBe(true);
    const row = page.locator('.career-row-button').first();
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.career-radar')).toHaveCount(0);
    await expect(page.getByRole('img', { name: /Interactive black desktop computer/ })).toBeVisible();
    await row.click();
    await expect(row).toHaveAttribute('aria-expanded', 'false');
    await page.locator('#collab').scrollIntoViewIfNeeded();
    await page.locator('#experience').scrollIntoViewIfNeeded();
    await expect(page.locator('.career-row').last()).toHaveCSS('opacity', '1');
  });
}
test('Experience respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.career-radar')).toHaveCount(0);
  await expect(page.locator('.career-row').first()).toHaveCSS('opacity', '1');
});
