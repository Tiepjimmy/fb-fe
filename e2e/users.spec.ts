import { test, expect } from '@playwright/test'

test.describe('Users Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/sign-in')
    await page.fill('input[type="email"]', 'admin@gmail.com')
    await page.fill('input[type="password"]', 'p@ssword123')
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/.*dashboard.*/)
    
    // Navigate to users
    await page.click('text=Users')
    await expect(page).toHaveURL(/.*users.*/)
  })

  test('should display users list', async ({ page }) => {
    await expect(page.locator('h1').filter({ hasText: 'Users' })).toBeVisible()
    // Wait for data to load (MSW mock might take a moment)
    await page.waitForTimeout(1000)
    // Check if the table is populated
    await expect(page.locator('table')).toBeVisible()
  })
})
