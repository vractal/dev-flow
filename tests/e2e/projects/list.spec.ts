import { test, expect } from '@playwright/test'

test.describe('Projects Page (Authenticated)', () => {
  test('should display projects page', async ({ page }) => {
    await page.goto('/projects')
    await page.waitForLoadState('networkidle')

    // Should be on projects page (not redirected to login)
    expect(page.url()).toContain('/projects')

    // Take visual snapshot
    await expect(page).toHaveScreenshot('projects-page.png', {
      maxDiffPixels: 100,
      animations: 'disabled',
    })
  })
})
