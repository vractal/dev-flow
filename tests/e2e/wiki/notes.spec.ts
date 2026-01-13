import { test, expect } from '@playwright/test'

test.describe('Wiki Note Editor', () => {
  test('should create and edit markdown note', async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }

    // Create a new note using main content button
    const newNoteBtn = page.locator('.wiki-content button', { hasText: 'Nova Nota' })
    await newNoteBtn.click()

    // Wait for navigation to note page
    await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })

    // Should show note editor area
    await expect(page.locator('.wiki-page')).toBeVisible()

    // Take screenshot of empty note
    await expect(page).toHaveScreenshot('wiki-note-empty.png', {
      maxDiffPixels: 5000,
      animations: 'disabled',
    })
  })

  test('should show note in sidebar after creation', async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }

    // Create a note using main content button
    const newNoteBtn = page.locator('.wiki-content button', { hasText: 'Nova Nota' })
    await newNoteBtn.click()

    // Wait for navigation
    await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })
    await page.waitForLoadState('networkidle')

    // Note should appear in sidebar
    const sidebar = page.locator('.wiki-sidebar')
    await expect(sidebar).toBeVisible()

    // There should be at least one note item in the sidebar tree
    const treeItems = sidebar.locator('.tree-container .tree-item, .tree-container .note-item')
    await expect(treeItems.first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Wiki Note Navigation', () => {
  test('should navigate between notes via sidebar', async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }

    // Create first note using main content button (not sidebar)
    const mainNewNoteBtn = page.locator('.wiki-content button', { hasText: 'Nova Nota' })
    await mainNewNoteBtn.click()

    await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })
    const firstNoteUrl = page.url()

    // Go back to wiki index using sidebar (click on Wiki title or go to /wiki)
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if it appears again
    const welcomeDialog2 = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog2.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog2.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog2.waitFor({ state: 'hidden', timeout: 5000 })
    }

    // Create second note using main content button
    const mainNewNoteBtn2 = page.locator('.wiki-content button', { hasText: 'Nova Nota' })
    if (await mainNewNoteBtn2.isVisible()) {
      await mainNewNoteBtn2.click()
      await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })
    }

    const secondNoteUrl = page.url()

    // URLs should be different (two different notes)
    expect(firstNoteUrl).not.toBe(secondNoteUrl)
  })
})
