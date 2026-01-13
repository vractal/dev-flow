import { Page } from '@playwright/test'

// Elements that change dynamically and should be masked in screenshots
export const maskDynamicElements = {
  mask: [
    '[data-testid="timestamp"]',
    '[data-testid="avatar"]',
    '[data-testid="elapsed-time"]',
    '.loading-spinner',
    '.p-skeleton',
  ],
}

// Wait for page to be fully loaded before taking screenshots
export async function waitForPageReady(page: Page) {
  // Wait for network to be idle
  await page.waitForLoadState('networkidle')

  // Wait for any loading spinners to disappear
  await page.waitForSelector('.loading-spinner', { state: 'hidden', timeout: 5000 }).catch(() => {})
  await page.waitForSelector('.p-skeleton', { state: 'hidden', timeout: 5000 }).catch(() => {})
}

// Take screenshot with standard options
export async function takeScreenshot(page: Page, name: string) {
  await waitForPageReady(page)
  return page.screenshot({
    path: `tests/snapshots/${name}`,
    fullPage: false,
    animations: 'disabled',
  })
}
