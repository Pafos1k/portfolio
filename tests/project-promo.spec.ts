import {test,expect} from '@playwright/test';

test('glass cards flip on hover and the entire linked card opens its destination',async({page,context})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');
 await page.locator('#projects').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY));
 await expect(page.locator('.project-card-link')).toHaveCount(4);
 const link=page.getByRole('link',{name:'Open MechaEagles',exact:true});await link.hover();
 await expect.poll(()=>link.locator('.project-flip').evaluate(e=>getComputedStyle(e).transform)).toContain('matrix3d(-1');
 await context.route('https://mechaeagles.com/**',r=>r.fulfill({body:'Project destination',contentType:'text/html'}));
 const popupPromise=page.waitForEvent('popup');await link.click();const popup=await popupPromise;await expect(popup).toHaveURL('https://mechaeagles.com/');await popup.close();
 await link.focus();await expect(link).toBeFocused();
 await expect(page.locator('.project-back').first()).toContainText('ride-sharing');
});

test('touch users can show details without opening the destination',async({browser})=>{
 const context=await browser.newContext({viewport:{width:393,height:900},hasTouch:true,isMobile:true});const page=await context.newPage();await page.goto('http://127.0.0.1:4173');
 await page.locator('#projects').evaluate(e=>scrollTo(0,e.getBoundingClientRect().top+scrollY));
 await page.getByRole('button',{name:'Show details for EagleRide',exact:true}).tap();await expect(page.locator('.project-tilt').first()).toHaveAttribute('data-flipped','true');
 await page.getByRole('button',{name:'Show preview for EagleRide',exact:true}).tap();await expect(page.locator('.project-tilt').first()).toHaveAttribute('data-flipped','false');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await context.close();
});

test('About finishes before Projects enters, with space after Projects',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.waitForTimeout(500);
 const start=await page.locator('#projects').evaluate(e=>e.getBoundingClientRect().top+scrollY);
 for(const offset of [-650,0,-650]) {
   await page.evaluate(y=>scrollTo(0,y),start+offset);await page.waitForTimeout(900);
   await expect(page.locator('.interactive-badge-scene')).toHaveAttribute('data-active','false');
 }
 const gap=await page.evaluate(()=>document.querySelector('#experience')!.getBoundingClientRect().top-document.querySelector('#projects')!.getBoundingClientRect().bottom);expect(gap).toBeGreaterThanOrEqual(80);
});

test('reduced motion disables flip interpolation',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.locator('.project-flip').first()).toHaveCSS('transition-duration','0s');
});

test('project artwork uses consistent 5:6 cards and the sponsor asset', async ({ page }) => {
  await page.goto('/#projects');
  const sizes = await page.locator('.project-tilt').evaluateAll(cards => cards.map(card => ({ width: (card as HTMLElement).offsetWidth, height: (card as HTMLElement).offsetHeight })));
  for (const size of sizes) expect(Math.abs(size.width / size.height - 5 / 6)).toBeLessThan(.01);
  const sponsor = page.locator('.project-showcase-art--mechaeagles img');
  await expect(sponsor).toHaveAttribute('src', '/assets/projects/mechaeagles-autumn-showcase.png');
  await expect(sponsor).toHaveCSS('object-fit', 'contain');
});
