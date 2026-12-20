import { expect, test, type Page } from '@playwright/test'

function bellButton(page: Page) {
  return page.getByRole('banner').getByRole('button', { name: /^Notifications/ })
}

function hasHorizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
}

test('coach opens the toast panel from the bell and closes it with Escape', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()

  const bell = bellButton(page)
  await expect(bell).toHaveAccessibleName('Notifications, 5 active')
  await expect(bell).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('region', { name: 'Toast notifications' })).not.toBeVisible()
  expect(await hasHorizontalOverflow(page)).toBe(false)

  await bell.click()
  const panel = page.getByRole('region', { name: 'Toast notifications' })
  await expect(panel).toBeVisible()
  await expect(bell).toHaveAttribute('aria-expanded', 'true')
  await expect(
    panel.getByRole('list', { name: 'Active notifications' }).getByRole('listitem'),
  ).toHaveCount(5)
  expect(await hasHorizontalOverflow(page)).toBe(false)

  await panel.getByRole('button', { name: 'Close notification' }).first().focus()
  await page.keyboard.press('Escape')
  await expect(panel).not.toBeVisible()
  await expect(bell).toHaveAttribute('aria-expanded', 'false')
  await expect(bell).toBeFocused()
})

test('toast panel starts collapsed on a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()

  const bell = bellButton(page)
  await expect(bell).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('region', { name: 'Toast notifications' })).not.toBeVisible()
  expect(await hasHorizontalOverflow(page)).toBe(false)

  await bell.click()
  await expect(page.getByRole('region', { name: 'Toast notifications' })).toBeVisible()
  await expect(bell).toHaveAttribute('aria-expanded', 'true')
  expect(await hasHorizontalOverflow(page)).toBe(false)
})

test('turning popups off removes the bell', async ({ page }) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(bellButton(page)).toBeVisible()

  await page.getByRole('switch', { name: 'Show toast popups' }).click()
  await expect(page.getByText('Toast popups turned off')).toBeVisible()
  await expect(bellButton(page)).toHaveCount(0)
})
