import { test, expect } from '@playwright/test'

test.describe('Visual Regression - Public Pages', () => {
  test('login page', async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    await expect(page).toHaveScreenshot('public-login.png', {
      maxDiffPixels: 100,
      animations: 'disabled',
    })
  })

  test('register page', async ({ page }) => {
    await page.goto('/register')
    await page.waitForLoadState('networkidle')

    await expect(page).toHaveScreenshot('public-register.png', {
      maxDiffPixels: 100,
      animations: 'disabled',
    })
  })
})

// Tests that require authentication would go here
// We'll add them after setting up proper auth in fixtures
