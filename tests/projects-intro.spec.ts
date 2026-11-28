import { test, expect } from '@playwright/test';

for (const width of [1440, 393]) {
  test(`original drone heading sits immediately above the project previews at ${width}px`, async ({ page }) => {
    await page.setViewportSize({width,height:900});
    const errors: string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto('/');
    const intro=page.locator('#projects-intro');
    await intro.evaluate(el=>scrollTo(0,el.getBoundingClientRect().top+scrollY-50));
    await expect(intro).toHaveAttribute('data-scene-state','ready',{timeout:30000});
    await expect(intro.getByRole('heading',{name:'PROJECTS'})).toBeVisible();
    await expect(intro).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
    expect(await page.evaluate(()=>{
      const intro=document.querySelector('#projects-intro')!.getBoundingClientRect();
      const book=document.querySelector('.project-promo')!.getBoundingClientRect();
      return Math.abs(intro.bottom-book.top);
    })).toBeLessThan(1);
    const bounds=await intro.boundingBox();
    await page.mouse.move(bounds!.x+bounds!.width*.2,bounds!.y+bounds!.height*.4);
    await page.waitForTimeout(1000);
    const first=await intro.locator('canvas').screenshot();
    await page.mouse.move(bounds!.x+bounds!.width*.8,bounds!.y+bounds!.height*.6);
    await page.waitForTimeout(1000);
    expect((await intro.locator('canvas').screenshot()).equals(first)).toBe(false);
    const flightTarget=await intro.getAttribute('data-flight-target');
    expect(flightTarget).not.toBeNull();
    const before=await page.evaluate(()=>scrollY);
    await page.mouse.wheel(0,500);
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(before+200);
    await expect(intro).toHaveAttribute('data-flight-target',flightTarget!);
    await page.mouse.wheel(0,-300);
    await page.waitForTimeout(300);
    await expect(intro).toHaveAttribute('data-flight-target',flightTarget!);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  });
}

test('reduced-motion drone remains still',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const intro=page.locator('#projects-intro');
  await intro.scrollIntoViewIfNeeded();
  await expect(intro).toHaveAttribute('data-scene-state','ready',{timeout:30000});
  await page.waitForTimeout(1000);
  const canvas=intro.locator('canvas');
  const frame=await canvas.screenshot();
  await page.waitForTimeout(500);
  expect((await canvas.screenshot()).equals(frame)).toBe(true);
});

test('drone runs while the extended canvas is visible and resumes after returning', async ({page}) => {
  await page.goto('/#projects');
  const intro=page.locator('#projects-intro');
  await expect(intro).toHaveAttribute('data-scene-state','ready',{timeout:30000});
  await intro.evaluate(el=>scrollTo(0,el.getBoundingClientRect().bottom+scrollY+20));
  await expect(intro).toHaveAttribute('data-scene-playing','true');
  await page.locator('#collab').scrollIntoViewIfNeeded();
  await expect(intro).toHaveAttribute('data-scene-playing','false');
  await intro.scrollIntoViewIfNeeded();
  await expect(intro).toHaveAttribute('data-scene-playing','true');
  const bounds=await intro.boundingBox();
  await page.mouse.move(bounds!.x+100,bounds!.y+80);
  const previous=await intro.getAttribute('data-flight-target');
  await page.mouse.move(bounds!.x+500,bounds!.y+100);
  await expect.poll(()=>intro.getAttribute('data-flight-target')).not.toBe(previous);
});
