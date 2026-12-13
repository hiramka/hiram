import { test, expect } from '@playwright/test';

test.describe('Portfolio E2E Smoke Suite', () => {
  test('renders cleanly, toggles light mode with legible contrast, and opens/closes modals', async ({ page }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    // Toggle to Light Mode via FloatingControls
    await page.locator('.floating-widget-pill').getByTitle(/Switch to Light Mode/i).click();
    await expect(page.locator('.light')).toBeVisible();

    // Open ContactModal and verify input text is dark (not white-on-white)
    await page.getByRole('button', { name: /LET'S TALK/i }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();

    const nameInput = page.getByLabel(/Your Name/i);
    const inputColors = await nameInput.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { color: style.color, backgroundColor: style.backgroundColor };
    });
    expect(inputColors.color).not.toBe('rgb(255, 255, 255)');
    expect(inputColors.color).not.toBe(inputColors.backgroundColor);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // Open ResumeModal and verify PRINT / SAVE CV AS PDF button contrast
    await page.getByRole('button', { name: /RÉSUMÉ/i }).first().click();
    const resumeDialog = page.getByRole('dialog');
    await expect(resumeDialog).toBeVisible();
    const printBtn = page.getByRole('button', { name: /PRINT \/ SAVE CV AS PDF/i });
    const printColors = await printBtn.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return { color: style.color, backgroundColor: style.backgroundColor };
    });
    expect(printColors.color).toBe('rgb(255, 255, 255)');
    expect(printColors.backgroundColor).not.toBe('rgb(255, 255, 255)');

    await page.keyboard.press('Escape');
    await expect(resumeDialog).toBeHidden();

    expect(pageErrors).toEqual([]);
  });

  test('opens certificate lightbox on click and closes on Escape', async ({ page }) => {
    await page.goto('/');

    const certButton = page.getByRole('button', { name: /Inspect Ethical Hacker certificate/i }).first();
    await certButton.click({ force: true });

    const certDialog = page.getByRole('dialog');
    await expect(certDialog).toBeVisible();
    await expect(certDialog.getByText('Ethical Hacker')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(certDialog).toBeHidden();
  });

  test('plays a turn in Tic-Tac-Toe on Unbeatable mode', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Unbeatable' }).click();
    await page.getByRole('button', { name: 'Row 1 column 1: empty' }).click();

    // Wait for AI ('O') to respond after 450ms delay
    await expect(page.locator('#playground button:has-text("O")')).toHaveCount(1, { timeout: 3000 });
  });

  test('mobile viewport has no horizontal overflow and exposes Projects drawer in tools tray', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflow).toBe(false);

    const projectsBtn = page.getByRole('button', { name: 'Projects', exact: true });
    await expect(projectsBtn).toBeVisible();
    await projectsBtn.click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.getByText('Shipped Projects Directory')).toBeVisible();
  });
});
