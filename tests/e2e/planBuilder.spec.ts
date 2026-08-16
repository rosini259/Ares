import { expect, test } from '@playwright/test'

test('coach creates a plan, assigns it to a client, and edits it', async ({ page }) => {
  await page.goto('/plan-builder')
  await expect(page.getByRole('heading', { name: 'Plan Builder' })).toBeVisible()

  await page.getByRole('button', { name: 'New plan' }).click()
  const createDialog = page.getByRole('dialog')
  await createDialog.getByLabel('Title').fill('E2E Strength Program')
  await createDialog.getByLabel('Exercise name').first().fill('E2E Squat')
  await createDialog.getByLabel('Target sets').first().fill('4')
  await createDialog.getByLabel('Target reps').first().fill('8')
  await createDialog.getByRole('button', { name: 'Create plan' }).click()
  await expect(page.getByText('Plan created')).toBeVisible()
  await expect(page.getByText('E2E Strength Program')).toBeVisible()

  await page.getByRole('button', { name: 'Assign E2E Strength Program to a client' }).click()
  const assignDialog = page.getByRole('dialog')
  await assignDialog.getByLabel('Client').click()
  await page.getByRole('option', { name: 'Aya Mansour' }).click()
  await assignDialog.getByRole('button', { name: 'Open calendar' }).click()
  const nextMonth = page.getByRole('button', { name: 'Next month' })
  for (let i = 0; i < 12; i += 1) {
    if (await page.getByText('September 2026').isVisible()) {
      break
    }
    await nextMonth.click()
  }
  await page.getByRole('button', { name: 'September 1, 2026' }).click()
  await assignDialog
    .getByRole('group', { name: 'Check-in frequency' })
    .getByRole('button', { name: 'Weekly' })
    .click()
  await assignDialog.getByRole('button', { name: 'Assign to client' }).click()
  await expect(page.getByText(/assigned to Aya Mansour/)).toBeVisible()

  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Clients' })
    .click()
  await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible()
  await page.getByRole('link', { name: 'Aya Mansour' }).click()
  await expect(page.getByRole('heading', { name: 'Plans' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'E2E Strength Program' })).toBeVisible()

  await page.getByRole('button', { name: 'Edit E2E Strength Program' }).click()
  const editDialog = page.getByRole('dialog', { name: 'Edit E2E Strength Program' })
  await editDialog.getByLabel('Exercise name').first().fill('E2E Squat Heavy')
  await editDialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Plan updated')).toBeVisible()
  await expect(page.getByText('E2E Squat Heavy')).toBeVisible()
})
