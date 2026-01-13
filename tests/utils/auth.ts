import { Page } from '@playwright/test'

export async function login(page: Page, email = 'test@example.com', password = 'password123') {
  await page.goto('/login')
  await page.fill('[data-testid="email"]', email)
  await page.fill('[data-testid="password"]', password)
  await page.click('[data-testid="submit"]')
  await page.waitForURL('/')
}

export async function logout(page: Page) {
  await page.click('[data-testid="user-menu"]')
  await page.click('[data-testid="logout"]')
  await page.waitForURL('/login')
}
