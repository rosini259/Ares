import { expect, test } from '@playwright/test'

test('coach creates an offer and assigns it to a client', async ({ page }) => {
  await page.goto('/subscriptions')
  await expect(page.getByRole('heading', { name: 'Subscriptions' })).toBeVisible()

  await page.getByRole('button', { name: 'New offer' }).click()
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel('Title').fill('E2E Gold')
  await createDialog.getByLabel('Duration (days)').fill('90')
  await createDialog.getByLabel('Price ($)').fill('399')
  await createDialog.getByRole('button', { name: 'Create offer' }).click()
  await expect(page.getByText('Subscription offer created')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'E2E Gold' })).toBeVisible()

  await page.getByRole('button', { name: 'Assign E2E Gold to a client' }).click()
  const assignDialog = page.getByRole('dialog')
  await assignDialog.getByRole('option', { name: /Aya Mansour/ }).click()
  await assignDialog.getByRole('button', { name: 'Assign to client' }).click()
  await expect(page.getByText('E2E Gold assigned to Aya Mansour')).toBeVisible()

  const sidebar = page.getByRole('navigation', { name: 'Main navigation' })
  await sidebar.getByRole('link', { name: 'Clients' }).click()
  await page.getByRole('link', { name: 'Aya Mansour' }).click()
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await expect(page.getByText('Package expiry — E2E Gold')).toBeVisible()

  await sidebar.getByRole('link', { name: 'Subscriptions' }).click()
  await page.getByRole('button', { name: 'Delete E2E Gold' }).click()
  const deleteDialog = page.getByRole('alertdialog')
  await deleteDialog.getByRole('button', { name: 'Delete offer' }).click()
  await expect(page.getByText('E2E Gold deleted')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'E2E Gold' })).not.toBeVisible()

  await sidebar.getByRole('link', { name: 'Clients' }).click()
  await page.getByRole('link', { name: 'Aya Mansour' }).click()
  await expect(page.getByText('Package expiry — E2E Gold')).toBeVisible()
})
