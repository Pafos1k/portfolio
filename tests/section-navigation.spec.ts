import { test, expect } from '@playwright/test';

for (const width of [1440, 393]) {
  test(`navigation follows the new section order at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForTimeout(600);
    const order = await page.evaluate(() => ['home','about','projects','experience','collab'].map(id => document.getElementById(id)!.getBoundingClientRect().top + scrollY));
    expect(order).toEqual([...order].sort((a,b) => a-b));
    await expect(page.getByText('SELECT AN EXPERIENCE', { exact: false })).toHaveCount(0);
    await expect(page.locator('.career-eyebrow')).toHaveCount(0);
    for (const id of ['about','projects','experience']) {
      await page.evaluate(() => scrollTo(0,0));
      if (width < 901) await page.getByRole('button', { name: 'Menu', exact: true }).click();
      await page.locator(`#cinema-nav-links a[href="#${id}"]`).click();
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect.poll(async () => page.locator(`#${id}`).evaluate(el => {
        const r = el.getBoundingClientRect();return r.top < innerHeight && r.bottom > 0;
      })).toBe(true);
      await page.waitForTimeout(800);
    }
    await page.locator('#collab').scrollIntoViewIfNeeded();
    await expect(page.locator('.collab-ribbon')).toHaveAttribute('data-ready', 'true');
    await expect(page.locator('#contact-heading')).toHaveCSS('opacity', '1');
    await expect(page.locator('#contact-heading')).toHaveText("Let's Collab");
    await page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: 'Experience', exact: true }).click();
    await expect(page).toHaveURL(/#experience$/);
    await expect.poll(async () => page.locator('#experience').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThan(5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
