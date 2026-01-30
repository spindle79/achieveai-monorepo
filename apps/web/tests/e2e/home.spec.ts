import { expect, test } from '@playwright/test';

test.describe('Home Page', () => {
  test('should load the home page', async ({ page }) => {
    await page.goto('/');

    // Check for the main heading
    await expect(page.getByRole('heading', { name: /Welcome to AchieveAI/i })).toBeVisible();
  });

  test('should display API status', async ({ page }) => {
    await page.goto('/');

    // Wait for the API call to complete
    await expect(page.getByText(/Status:/i)).toBeVisible();
    await expect(page.getByText(/ok/i)).toBeVisible();
  });

  test('should toggle theme', async ({ page }) => {
    await page.goto('/');

    // Find and click the toggle button
    const toggleButton = page.getByRole('button', { name: /Toggle Theme/i });
    await expect(toggleButton).toBeVisible();

    // Initial state should be Light
    await expect(page.getByText(/Current mode: Light/i)).toBeVisible();

    // Click to toggle
    await toggleButton.click();

    // Should now show Dark
    await expect(page.getByText(/Current mode: Dark/i)).toBeVisible();
  });
});
