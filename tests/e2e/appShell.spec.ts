import { expect, test } from '@playwright/test'

test('coach opens the app and navigates through the shell', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()

  const sidebar = page.getByRole('navigation', { name: 'Main navigation' })

  await sidebar.getByRole('link', { name: 'Clients' }).click()
  await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible()

  await sidebar.getByRole('link', { name: 'Notifications' }).click()
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()

  await sidebar.getByRole('link', { name: 'Plan Builder' }).click()
  await expect(page.getByRole('heading', { name: 'Plan Builder' })).toBeVisible()
})

test('coach lands on the not found page for an unknown URL', async ({ page }) => {
  await page.goto('/does-not-exist')

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()

  await page.getByRole('link', { name: 'Go to Home' }).click()
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
})

test('coach toggles dark mode from the top bar', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/dark/)
})
