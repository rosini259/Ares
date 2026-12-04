import { expect, test } from '@playwright/test'

test('coach filters the notification history by type', async ({ page }) => {
  await page.goto('/notifications')
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()

  const list = page.getByRole('list', { name: 'Notifications' })
  await expect(list.getByRole('listitem')).toHaveCount(6)

  const filters = page.getByRole('group', { name: 'Filter by type' })
  await filters.getByRole('button', { name: 'Package expired', exact: true }).click()
  await expect(list.getByRole('listitem')).toHaveCount(2)

  await filters.getByRole('button', { name: 'Plan overdue', exact: true }).click()
  await expect(list.getByRole('listitem')).toHaveCount(6)
})

test('coach opens a client from a notification', async ({ page }) => {
  await page.goto('/notifications')
  const list = page.getByRole('list', { name: 'Notifications' })
  await expect(list.getByRole('listitem')).toHaveCount(6)

  await page.getByRole('button', { name: "View Karim Nour's package expired" }).click()
  await expect(page).toHaveURL(/\/clients\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('heading', { name: 'Karim Nour' })).toBeVisible()
})

test('coach messages and dismisses without leaving the page', async ({ page }) => {
  await page.goto('/notifications')
  const first = page.getByRole('list', { name: 'Notifications' }).getByRole('listitem').first()

  await first.getByRole('button', { name: "Message about Karim Nour's package expired" }).click()
  await expect(page.getByText('Messaging client is coming in Release 2')).toBeVisible()
  await expect(page).toHaveURL(/\/notifications\/?$/)

  await first.getByRole('button', { name: "Dismiss Karim Nour's package expired" }).click()
  await expect(first.getByText('Dismissed')).toBeVisible()
  await expect(page).toHaveURL(/\/notifications\/?$/)
})
