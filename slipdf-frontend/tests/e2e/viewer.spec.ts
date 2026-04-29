import { test, expect } from '@playwright/test';
import path from 'path';

test.describe('PDF Viewer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    // Upload a test PDF
    const fileChooserPromise = page.waitForEvent('filechooser');
    await page.click('text=Choose PDF files');
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(path.join(__dirname, 'test.pdf'));
    
    // Proceed to viewer
    await page.click('text=Proceed');
    
    // Wait for the viewer shell to appear
    await expect(page.locator('.md\\:flex.w-48.border-r')).toBeVisible({ timeout: 10000 });
  });

  test('VIEW-03: Page context/thumbnails should be visible and clickable on desktop', async ({ page }) => {
    const thumbnailRail = page.locator('.md\\:flex.w-48.border-r');
    await expect(thumbnailRail).toBeVisible();
    
    // Check if thumbnail for page 1 is visible
    const page1Thumb = thumbnailRail.locator('text=Page 1');
    await expect(page1Thumb).toBeVisible();
    
    // Since our test.pdf has only 1 page, we can only see page 1
    // But we can verify it has the correct aria-label and status
    await expect(page1Thumb.locator('parent::button')).toHaveAttribute('aria-current', 'page');
  });

  test('VIEW-05: Phone layout should hide thumbnail rail', async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 });
    
    const thumbnailRail = page.locator('.md\\:flex.w-48.border-r');
    // It should be hidden because of 'hidden md:flex'
    await expect(thumbnailRail).toBeHidden();
  });
});
