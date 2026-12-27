import { test, expect } from '@playwright/test';

test.describe('FlipGame Responsive Shell & Routing', () => {
  test.beforeEach(async ({ page }) => {
    // Abort external fonts network requests for speed & offline reliability
    await page.route(/googleapis\.com|gstatic\.com/, (route) => route.abort());
  });

  test('renders Home view with correct title and no horizontal overflow', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Check document title
    await expect(page).toHaveTitle(/FlipGame/i);

    // Verify FLIPGAME logo is visible
    const logo = page.locator('text=FLIPGAME').first();
    await expect(logo).toBeVisible();

    // Check no horizontal scrollbar exists
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);

    // Verify main action buttons exist
    const createButton = page.locator('button:has-text("CREATE ROOM")');
    await expect(createButton).toBeVisible();

    const joinButton = page.locator('button:has-text("JOIN")');
    await expect(joinButton).toBeVisible();
  });

  test('toggles CRT overlay and sound mute', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // CRT overlay starts visible
    const crtOverlay = page.locator('[data-testid="crt-overlay"]');
    await expect(crtOverlay).toBeVisible();

    // Toggle CRT off
    const crtButton = page.locator('button[aria-label="Toggle CRT Scanline Effect"]');
    await crtButton.click();
    await expect(crtOverlay).not.toBeAttached();

    // Toggle CRT back on
    await crtButton.click();
    await expect(crtOverlay).toBeVisible();

    // Toggle Sound button
    const soundButton = page.locator('button[aria-label="Mute Sound"], button[aria-label="Unmute Sound"]');
    await expect(soundButton).toBeVisible();
    await soundButton.click();
  });

  test('handles room code entry and navigates to Join screen', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // Fill room code input
    const input = page.locator('input[placeholder="ABCDE"]');
    await input.fill('test9');
    await expect(input).toHaveValue('TEST9');

    // Click JOIN
    const joinBtn = page.locator('button:has-text("JOIN")');
    await joinBtn.click();

    // Expect navigation to /join/TEST9
    await expect(page).toHaveURL(/\/join\/TEST9/);
    await expect(page.locator('text=ROOM: TEST9')).toBeVisible();
  });

  test('navigates to Room lobby and supports copying link', async ({ page }) => {
    await page.goto('/room/XY789', { waitUntil: 'domcontentloaded' });

    await expect(page.locator('text=ROOM CODE:')).toBeVisible();
    await expect(page.locator('text=XY789')).toBeVisible();

    // Verify Copy Link button
    const copyBtn = page.locator('button:has-text("COPY LINK")');
    await expect(copyBtn).toBeVisible();
  });
});
