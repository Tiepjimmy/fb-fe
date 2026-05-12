import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should login successfully with valid credentials', async ({ page }) => {
    // Navigate to the app (should redirect to sign-in)
    await page.goto('/')

    // Wait for the sign-in page to load
    await expect(page).toHaveURL(/.*sign-in/)

    // Fill in the form
    await page.fill('input[type="email"]', 'admin@gmail.com')
    await page.fill('input[type="password"]', 'p@ssword123')

    // Submit the form
    await page.click('button[type="submit"]')

    // Wait for navigation back to the dashboard
    await expect(page).toHaveURL(/.*dashboard.*/)
    
    // Verify dashboard heading using text content
    await expect(page.locator('h1').filter({ hasText: 'Dashboard' })).toBeVisible()
  })

  test('should show error with invalid credentials', async ({ page }) => {
    await page.goto('/sign-in')

    await page.fill('input[type="email"]', 'wrong@gmail.com')
    await page.fill('input[type="password"]', 'wrongpass')

    await page.click('button[type="submit"]')

    // Expect an error toast or feedback
    await expect(page.locator('text=Invalid credentials')).toBeVisible()
  })
})
