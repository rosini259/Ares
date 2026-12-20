import { expect, test, type Locator, type Page } from '@playwright/test'

async function openToastPanel(page: Page): Promise<Locator> {
  await page
    .getByRole('banner')
    .getByRole('button', { name: /^Notifications/ })
    .click()
  return page.getByRole('region', { name: 'Toast notifications' })
}

test('coach filters the notification history by type', async ({ page }) => {
  await page.goto('/notifications')
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()

  const list = page.getByRole('list', { name: 'Notifications', exact: true })
  await expect(list.getByRole('listitem')).toHaveCount(6)

  const filters = page.getByRole('group', { name: 'Filter by type' })
  await filters.getByRole('button', { name: 'Package expired', exact: true }).click()
  await expect(list.getByRole('listitem')).toHaveCount(2)

  await filters.getByRole('button', { name: 'Plan overdue', exact: true }).click()
  await expect(list.getByRole('listitem')).toHaveCount(6)
})

test('coach opens a client from a notification', async ({ page }) => {
  await page.goto('/notifications')
  const list = page.getByRole('list', { name: 'Notifications', exact: true })
  await expect(list.getByRole('listitem')).toHaveCount(6)

  await list.getByText("Karim Nour's package expired").click()
  await expect(page).toHaveURL(/\/clients\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('heading', { name: 'Karim Nour' })).toBeVisible()
})

test('coach messages and dismisses without leaving the page', async ({ page }) => {
  await page.goto('/notifications')
  const first = page
    .getByRole('list', { name: 'Notifications', exact: true })
    .getByRole('listitem')
    .first()

  await first.getByRole('button', { name: "Message about Karim Nour's package expired" }).click()
  await expect(page.getByText('Messaging client is coming in Release 2')).toBeVisible()
  await expect(page).toHaveURL(/\/notifications\/?$/)

  await first
    .getByRole('button', { name: "Don't show again: Karim Nour's package expired" })
    .click()
  await expect(first.getByText('Dismissed')).toBeVisible()
  await expect(page).toHaveURL(/\/notifications\/?$/)
})

test('coach closes a popup without dismissing the notification', async ({ page }) => {
  await page.goto('/notifications')
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()

  const list = page.getByRole('list', { name: 'Notifications', exact: true })
  await expect(list.getByRole('listitem')).toHaveCount(6)
  const expiredCard = list.locator('li', { hasText: "Karim Nour's package expired" })

  const panel = await openToastPanel(page)
  const expiredPopup = panel
    .getByRole('listitem')
    .filter({ hasText: "Karim Nour's package expired" })
  await expiredPopup.getByRole('button', { name: 'Close notification' }).click()

  await expect(expiredPopup).toHaveCount(0)
  await expect(list.getByRole('listitem')).toHaveCount(6)
  await expect(expiredCard.getByText('Waiting')).toBeVisible()
})

test('coach dismisses from the popup and the card updates immediately', async ({ page }) => {
  await page.goto('/notifications')
  const list = page.getByRole('list', { name: 'Notifications', exact: true })
  const expiredCard = list.locator('li', { hasText: "Karim Nour's package expired" })
  await expect(expiredCard.getByText('Waiting')).toBeVisible()

  const panel = await openToastPanel(page)
  const expiredPopup = panel
    .getByRole('listitem')
    .filter({ hasText: "Karim Nour's package expired" })
  await expiredPopup
    .getByRole('button', { name: "Don't show again for Karim Nour's package expired" })
    .click()

  await expect(expiredPopup).toHaveCount(0)
  await expect(expiredCard.getByText('Dismissed')).toBeVisible()
})

test('opening the app again does not duplicate notifications', async ({ page }) => {
  await page.goto('/notifications')
  const list = page.getByRole('list', { name: 'Notifications', exact: true })
  await expect(list.getByRole('listitem')).toHaveCount(6)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()
  await expect(list.getByRole('listitem')).toHaveCount(6)
})
