import { expect, test } from '@playwright/test';

test.describe('Phase 2: About section & persistent 3D card transition', () => {
  test('renders single persistent canvas, smooth-scrolls to #about, and flips card without console errors', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      errors.push(err.message);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2600);

    // Single persistent fixed canvas
    await expect(page.locator('main > div.fixed canvas')).toHaveCount(1);

    // Click chevron -> scrolls smoothly to #about
    await page.locator('button[aria-label="Scroll down one viewport"]').click();
    await page.waitForTimeout(1800);

    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(700);
    await expect(page.locator('#about')).toBeVisible();
    await expect(page.locator('#about a[href="mailto:vigneche@gmail.com"]')).toBeVisible();

    // Persistent canvas still count === 1
    await expect(page.locator('main > div.fixed canvas')).toHaveCount(1);

    // Wheel over card still scrolls page
    await page.mouse.move(1094, 430);
    await page.mouse.wheel(0, -300);
    await page.waitForTimeout(500);
    const scrollAfterWheel = await page.evaluate(() => window.scrollY);
    expect(scrollAfterWheel).toBeLessThan(scrollY);

    expect(errors).toEqual([]);
  });
});
