import { test, expect } from '@playwright/test'

test.describe('Login Page', () => {
  test('should display login page with form', async ({ page }) => {
    await page.goto('/login')
    await page.waitForLoadState('networkidle')

    // Wait for form to be visible (more specific selector)
    const form = page.locator('form')
    await expect(form).toBeVisible({ timeout: 10000 })

    // Check form elements exist
    await expect(page.locator('input[type="email"]')).toBeVisible()
    await expect(page.locator('input[type="password"]')).toBeVisible()
    await expect(page.locator('button[type="submit"]')).toBeVisible()

    // Take visual snapshot
    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffPixels: 100,
      animations: 'disabled',
    })
  })
})
