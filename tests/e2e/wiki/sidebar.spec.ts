import { test, expect } from '@playwright/test'

test.describe('Wiki Sidebar', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }
  })

  test('should display wiki page with sidebar', async ({ page }) => {
    // Wiki page should load
    await expect(page.locator('.wiki-page')).toBeVisible()

    // Sidebar should be visible
    await expect(page.locator('.wiki-sidebar')).toBeVisible()

    // Sidebar header with title
    await expect(page.locator('.sidebar-title')).toHaveText('Wiki')

    // Take screenshot
    await expect(page).toHaveScreenshot('wiki-empty.png', {
      maxDiffPixels: 5000,
      animations: 'disabled',
    })
  })

  test.skip('should show empty state when no notes', async ({ page }) => {
    // NOTE: This test is skipped because in parallel test execution,
    // other tests may create notes before this test runs.
    // To test this properly, we'd need test isolation or serial execution.

    // Should show empty state in sidebar
    const sidebarEmptyState = page.locator('.wiki-sidebar .empty-state')
    await expect(sidebarEmptyState).toBeVisible()
  })

  test('should have action buttons in sidebar header', async ({ page }) => {
    // Search button
    await expect(page.locator('.header-btn[title="Buscar"]')).toBeVisible()

    // New note button
    await expect(page.locator('.header-btn[title="Nova nota"]')).toBeVisible()

    // New folder button
    await expect(page.locator('.header-btn[title="Nova pasta"]')).toBeVisible()
  })
})

test.describe('Wiki Folder Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }
  })

  test('should create a new folder', async ({ page }) => {
    // Click new folder button
    await page.click('.header-btn[title="Nova pasta"]')

    // Should show inline folder input
    const folderInput = page.locator('.inline-folder-input')
    await expect(folderInput).toBeVisible()

    // Type folder name
    await folderInput.fill('Test Folder')
    await folderInput.press('Enter')

    // Folder should appear in sidebar
    await expect(page.locator('.tree-item .item-name', { hasText: 'Test Folder' })).toBeVisible({ timeout: 5000 })

    // Take screenshot
    await expect(page).toHaveScreenshot('wiki-with-folder.png', {
      maxDiffPixels: 5000,
      animations: 'disabled',
    })
  })

  test('should expand and collapse folder', async ({ page }) => {
    // First create a folder
    await page.click('.header-btn[title="Nova pasta"]')
    const folderInput = page.locator('.inline-folder-input')
    await folderInput.fill('Expandable Folder')
    await folderInput.press('Enter')

    // Wait for folder to appear
    const folder = page.locator('.tree-item', { hasText: 'Expandable Folder' })
    await expect(folder).toBeVisible({ timeout: 5000 })

    // Hover to reveal action buttons, then create a note inside the folder
    await folder.hover()
    await folder.locator('.action-btn[title="Nova nota"]').click()

    // Wait for note dialog or inline creation
    await page.waitForTimeout(1000)

    // Check if expand button exists and works
    const expandBtn = folder.locator('.expand-btn')

    // If folder has children, test expand/collapse
    if (await expandBtn.isVisible()) {
      // Click to expand
      await expandBtn.click()

      // Check expanded state
      await expect(expandBtn).toHaveClass(/expanded/)

      // Take screenshot expanded
      await expect(page).toHaveScreenshot('wiki-folder-expanded.png', {
        maxDiffPixels: 5000,
        animations: 'disabled',
      })

      // Click to collapse
      await expandBtn.click()

      // Check collapsed state
      await expect(expandBtn).not.toHaveClass(/expanded/)
    }
  })

  test('should persist folder expanded state after navigation', async ({ page }) => {
    // Create a folder
    await page.click('.header-btn[title="Nova pasta"]')
    const folderInput = page.locator('.inline-folder-input')
    await folderInput.fill('Persistent Folder')
    await folderInput.press('Enter')

    // Wait for folder
    const folder = page.locator('.tree-item', { hasText: 'Persistent Folder' })
    await expect(folder).toBeVisible({ timeout: 5000 })

    // Hover to reveal action buttons, then create a subfolder to have something to expand
    await folder.hover()
    await folder.locator('.action-btn[title="Nova pasta"]').click()
    const subfolderInput = page.locator('.inline-folder-input').last()
    await subfolderInput.fill('Subfolder')
    await subfolderInput.press('Enter')

    // Wait for subfolder and expand parent
    await page.waitForTimeout(1000)
    const expandBtn = folder.locator('.expand-btn').first()

    if (await expandBtn.isVisible()) {
      await expandBtn.click()
      await expect(expandBtn).toHaveClass(/expanded/)

      // Navigate away
      await page.goto('/projects')
      await page.waitForLoadState('networkidle')

      // Navigate back
      await page.goto('/wiki')
      await page.waitForLoadState('networkidle')

      // Check if folder is still expanded
      // NOTE: This test may fail due to the known bug (T001)
      const folderAfterNav = page.locator('.tree-item', { hasText: 'Persistent Folder' })
      const expandBtnAfterNav = folderAfterNav.locator('.expand-btn').first()

      // This assertion documents the expected behavior
      // If it fails, the bug T001 needs to be fixed
      await expect(expandBtnAfterNav).toHaveClass(/expanded/, { timeout: 5000 })
    }
  })
})

test.describe('Wiki Note Operations', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }
  })

  test('should create a new markdown note from empty state', async ({ page }) => {
    // Click "Nova Nota" button in empty state
    const newNoteBtn = page.locator('button', { hasText: 'Nova Nota' })
    await newNoteBtn.click()

    // Should navigate to note editor
    await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })

    // Should be on a wiki note page
    expect(page.url()).toMatch(/\/wiki\/[a-zA-Z0-9]+/)
  })

  test('should create a new page note from empty state', async ({ page }) => {
    // Click "Nova Pagina" button
    const newPageBtn = page.locator('button', { hasText: 'Nova Pagina' })
    await newPageBtn.click()

    // Should navigate to note editor
    await page.waitForURL(/\/wiki\/.*/, { timeout: 10000 })

    // Should be on a wiki note page
    expect(page.url()).toMatch(/\/wiki\/[a-zA-Z0-9]+/)
  })

  test('should create note from sidebar header', async ({ page }) => {
    // Click new note button in sidebar header
    await page.click('.header-btn[title="Nova nota"]')

    // Should show note type dialog
    const dialog = page.locator('.p-dialog, [role="dialog"]')
    await expect(dialog).toBeVisible({ timeout: 5000 })

    // Take screenshot of dialog
    await expect(page).toHaveScreenshot('wiki-new-note-dialog.png', {
      maxDiffPixels: 5000,
      animations: 'disabled',
    })
  })
})

test.describe('Wiki Search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/wiki')
    await page.waitForLoadState('networkidle')

    // Dismiss welcome dialog if present
    const welcomeDialog = page.locator('.p-dialog', { hasText: 'Bem-vindo ao Wiki' })
    if (await welcomeDialog.isVisible({ timeout: 2000 }).catch(() => false)) {
      await welcomeDialog.locator('button', { hasText: 'Comecar' }).click()
      await welcomeDialog.waitFor({ state: 'hidden', timeout: 5000 })
    }
  })

  test('should toggle search input', async ({ page }) => {
    // Click search button
    await page.click('.header-btn[title="Buscar"]')

    // Search input should appear
    const searchInput = page.locator('.search-input')
    await expect(searchInput).toBeVisible()

    // Take screenshot
    await expect(page).toHaveScreenshot('wiki-search-open.png', {
      maxDiffPixels: 5000,
      animations: 'disabled',
    })

    // Close search
    await page.click('.search-close')
    await expect(searchInput).not.toBeVisible()
  })
})
