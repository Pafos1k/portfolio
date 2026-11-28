import { test, expect } from '@playwright/test';

for (const [width, height] of [[1536, 1024], [1440, 800], [390, 844]]) {
  test(`homepage and assets load at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    await page.goto('/');
    await expect(page).toHaveTitle('Vlad Hoila | Software Engineer & Full Stack Developer');
    await expect(page.locator('.cinema-copy h1')).toHaveText('Full StackDeveloper');
    await expect(page.locator('.pastel-artwork')).toHaveCount(1);
    await expect(page.locator('.cinema-nav nav a')).toHaveText(['HOME', 'ABOUT', 'PROJECTS', 'EXPERIENCE']);
    await expect(page.locator('.cinema-connect')).toHaveAttribute('href', 'mailto:hoilavladislav@gmail.com');
    await expect(page.locator('a[href="/about"],a[href="/works"],a[href="/contact"]')).toHaveCount(0);
    // Asset validation explicitly requests offscreen lazy images too.
    await page.locator('img[loading="lazy"]').evaluateAll(images => images.forEach(image => image.setAttribute('loading', 'eager')));
    await page.waitForLoadState('networkidle');
    expect(await page.locator('img').evaluateAll(images => images.every(image => (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

for (const path of ['/about', '/works', '/works/example', '/contact', '/blog', '/blog/example', '/experience']) {
  test(`retired route ${path} resolves to homepage`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL('/');
    await expect(page.locator('.pastel-hero')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
  });
}

test('Scroll to Explore and reduced motion still work', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.pastel-hero .explore-arrow svg')).toHaveCSS('animation-name', 'none');
  await page.locator('.pastel-hero .cinema-scroll').click();
  await expect.poll(() => page.locator('.cloud-bridge').evaluate(el => Math.round(el.getBoundingClientRect().top))).toBe(0);
});

test('mobile navigation retains keyboard interaction', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu', exact: true });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('#cinema-nav-links')).toHaveClass('is-open');
  await page.locator('#cinema-nav-links a[href="#home"]').focus();
  await page.keyboard.press('Escape');
  await expect(page.locator('.cinema-menu')).toHaveAttribute('aria-expanded', 'false');
});

test('original Leporello engine folds, reverses and releases its back cover', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await page.waitForTimeout(1000);
  const section = page.locator('#projects');
  const height = await section.evaluate(el => el.getBoundingClientRect().height);
  const top = await section.evaluate(el => el.getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo(0, y), top);
  await expect(section).toHaveClass(/lp-ready/);
  await page.evaluate(y => scrollTo(0, y), top + 480);
  await page.waitForTimeout(500);
  expect(await section.evaluate(el => el.getBoundingClientRect().height)).toBe(height);
  const resting = await page.locator('.lp-work').first().evaluate(el => el.getAttribute('style'));
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(1000);
  expect(await page.locator('.lp-work').first().evaluate(el => el.getAttribute('style'))).not.toBe(resting);
  expect(Math.abs(await page.locator('.lp-stage').evaluate(el => el.getBoundingClientRect().top))).toBeLessThan(1);
  const panelCount = await page.locator(".lp-panel").count();
  await page.evaluate(y => scrollTo(0, y), top + 640 + (panelCount - 1) * 640 + 224);
  await expect(page.locator('.lp-book')).toBeVisible();
  await page.waitForTimeout(1600);
  await page.keyboard.press('Escape');
  await expect(page.locator('.lp-track')).not.toHaveAttribute('hidden');
  await expect(page.locator('.lp-work').first()).toHaveCSS('visibility', 'visible');
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await page.evaluate(y => scrollTo(0, y), top);
  await expect(page.locator('.lp-track')).not.toHaveAttribute('hidden');
  await expect(page.locator('.lp-work').first()).toHaveCSS('visibility', 'visible');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('.interactive-badge-scene')).toHaveAttribute('data-active', 'false');
});

test('eight project pages and connected Notes stay over clouds and hand off to the footer', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await page.waitForTimeout(1000);
  await expect(page.locator('.lp-work')).toHaveCount(8);
  for (const name of ['eagleride', 'mechaflow', 'mechaeagles', 'meetra']) {
    await expect(page.locator(`[data-project="${name}"][data-device="desktop"]`)).toHaveCount(1);
    await expect(page.locator(`[data-project="${name}"][data-device="mobile"]`)).toHaveCount(1);
  }
  const top = await page.locator('#projects').evaluate(el => el.getBoundingClientRect().top + scrollY);
  await page.evaluate(y => scrollTo(0, y), top);
  await expect(page.locator('#projects')).toHaveClass(/lp-ready/);
  await expect(page.locator('.lp-stage')).toHaveCSS('background-image', 'none');
  for (let index = 1; index <= 8; index++) {
    await page.evaluate(y => scrollTo(0, y), top + 640 + Math.max(1, index) * 640);
    await expect(page.locator(`.lp-work[data-i="${index}"]`)).toBeInViewport();
  }
  await expect(page.locator('.lp-track > .lp-panel').last()).toHaveClass(/lp-notes/);
  await expect(page.locator('.lp-notes .lp-nlist li')).toHaveCount(3);
  await page.evaluate(y => scrollTo(0, y), top + 640 + 9 * 640);
  await expect(page.locator('.lp-notes')).toBeInViewport();
  await expect(page.locator('.lp-notes')).toHaveCSS('transform-style', 'preserve-3d');
  expect(await page.locator('.lp-notes').evaluate(el => getComputedStyle(el, '::before').backdropFilter)).toBe('blur(12px)');
  await page.evaluate(y => scrollTo(0, y), top + 6640);
  await expect(page.locator('.lp-book')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await page.locator('#collab').evaluate(el => scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect(page.locator('#collab')).toBeInViewport({ ratio: .99 });
  await expect(page.locator('.interactive-badge-scene')).toHaveAttribute('data-active', 'false');
  expect(await page.locator('.projects-cloud-scene').evaluate(el => el.getBoundingClientRect().bottom)).toBeLessThan(1);
  await page.evaluate(y => scrollTo(0, y), top + 5960);
  await expect(page.locator('.lp-track')).not.toHaveAttribute('hidden');
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).not.toBe('hidden');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator('.pastel-hero')).toBeInViewport();
});

test('Projects arrives in the reference reading pose and reverses', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await page.goto('/');
  await page.waitForTimeout(1000);
  const top = await page.locator('#projects').evaluate(el => el.getBoundingClientRect().top + scrollY);
  const seek = async (offset: number) => {
    await page.evaluate(y => scrollTo(0, y), top + offset);
    await page.waitForTimeout(900);
  };
  const foreground = page.locator('.lp-presentation');
  await seek(0);
  await expect(foreground).toHaveCSS('opacity', '1');
  await expect(foreground).toHaveCSS('transform', 'none');
  const folded = await page.locator('.lp-cover').getAttribute('style');
  await seek(80);
  expect(await page.locator('.lp-cover').getAttribute('style')).toBe(folded);
  await seek(360);
  const partial = await page.locator('.lp-cover').getAttribute('style');
  expect(partial).not.toBe(folded);
  await page.waitForTimeout(1000);
  const stopped = await page.locator('.lp-cover').getAttribute('style');
  await page.waitForTimeout(500);
  expect(await page.locator('.lp-cover').getAttribute('style')).toBe(stopped);
  await seek(640);
  expect(await page.locator('.lp-cover').getAttribute('style')).not.toBe(partial);
  await seek(1280);
  await seek(0);
  expect(await page.locator('.lp-cover').getAttribute('style')).toBe(folded);
  await expect(page.locator('.lp-label')).toHaveCount(0);
  await expect(page.locator('.lp-scroll-cue .explore-label')).toHaveText('SCROLL TO UNFOLD');
  await expect(page.locator('.lp-scroll-cue svg')).toHaveCSS('animation-name', 'explore-float');
});
