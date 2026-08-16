import { expect, test } from '@playwright/test'

test('coach creates a client, archives it, and reactivates it', async ({ page }) => {
  await page.goto('/clients')
  await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible()

  await page.getByRole('button', { name: 'Add client' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name').fill('E2E Client')
  await dialog.getByLabel('Phone').fill('+201000000009')
  await dialog.getByLabel('Email').fill('e2e@example.test')
  await dialog.getByRole('button', { name: 'Create client' }).click()
  await expect(page.getByText('Client created')).toBeVisible()
  await expect(page.getByText('E2E Client', { exact: true })).toBeVisible()

  await page.getByRole('searchbox', { name: 'Search clients' }).fill('E2E Client')
  await expect(page.getByText('E2E Client', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Archive E2E Client' }).click()
  const confirm = page.getByRole('dialog')
  await confirm.getByRole('button', { name: 'Archive' }).click()
  await expect(page.getByText('E2E Client archived')).toBeVisible()
  await expect(page.getByText('E2E Client', { exact: true })).not.toBeVisible()

  await page.getByRole('button', { name: 'Archived' }).click()
  await expect(page.getByText('E2E Client', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Reactivate E2E Client' }).click()
  const reactivate = page.getByRole('dialog')
  await reactivate.getByRole('button', { name: 'Reactivate' }).click()
  await expect(page.getByText('E2E Client reactivated')).toBeVisible()
  await page.getByRole('button', { name: 'Active' }).click()
  await expect(page.getByText('E2E Client', { exact: true })).toBeVisible()
})
