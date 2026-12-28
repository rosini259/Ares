import { expect, test } from '@playwright/test'

const AYA_CLIENT_ID = '283d2513-4bd7-559c-a204-1e607d6b1bd9'

test('coach filters and reviews a client check-in from the inbox', async ({ page }) => {
  await page.goto('/check-ins')
  await expect(page.getByRole('heading', { name: 'Check-ins' })).toBeVisible()

  const statusFilter = page.getByRole('group', { name: 'Filter check-ins by status' })
  await statusFilter.getByRole('button', { name: 'Reviewed' }).click()
  await expect(page.getByText('No reviewed check-ins in this filter.')).toBeVisible()
  await statusFilter.getByRole('button', { name: 'All' }).click()

  const card = page.getByRole('button', { name: /Aya Mansour/ })
  await expect(card).toContainText('6 items changed')
  await card.click()

  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await expect(dialog.getByText('4 check-ins · 6 changes')).toBeVisible()

  const comparison = dialog.getByRole('group', { name: 'Compare changes against' })
  await comparison.getByRole('button', { name: 'Vs previous' }).click()

  const workoutGroup = dialog.getByRole('button', { name: /^Workout/ })
  await expect(workoutGroup).toHaveAttribute('aria-expanded', 'false')
  await workoutGroup.click()
  await expect(workoutGroup).toHaveAttribute('aria-expanded', 'true')
  await expect(dialog.getByText('-2 reps · +2.5 kg').first()).toBeVisible()

  const noteField = dialog.getByRole('textbox', { name: 'Coach note on Bench Press' }).first()
  await noteField.fill('Watch the knee tracking')
  await noteField.locator('xpath=..').getByRole('button', { name: 'Save' }).click()
  await expect(dialog.getByText('Coach note (saved)').first()).toBeVisible()

  await dialog.getByRole('button', { name: 'Mark as reviewed' }).click()
  await expect(page.getByText('Check-ins marked as reviewed')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page.getByRole('button', { name: /Aya Mansour/ })).toContainText('Reviewed')
})

test('deleting an assigned plan keeps its check-ins on the client page and inbox', async ({
  page,
}) => {
  await page.goto(`/clients/${AYA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()

  await page.getByRole('button', { name: 'Plans' }).click()
  await page.getByRole('button', { name: 'Delete Full Body Foundation' }).click()
  const confirm = page.getByRole('alertdialog')
  await expect(confirm.getByText('Delete "Full Body Foundation"?')).toBeVisible()
  await expect(
    confirm.getByText(
      'This deletes the plan assigned to this client. Its existing check-ins are kept.',
    ),
  ).toBeVisible()
  await confirm.getByRole('button', { name: 'Delete plan' }).click()
  await expect(page.getByText('Full Body Foundation deleted')).toBeVisible()

  await page.getByRole('button', { name: 'Check-ins' }).click()
  const checkInsSection = page.getByRole('region', { name: 'Check-ins' })
  await expect(checkInsSection.getByRole('heading', { name: 'Deleted plan' })).toBeVisible()
  await expect(checkInsSection.getByText('(deleted)').first()).toBeVisible()
  await expect(checkInsSection.getByText('Full Body Foundation')).toHaveCount(0)

  const sidebar = page.getByRole('navigation', { name: 'Main navigation' })
  await sidebar.getByRole('link', { name: 'Check-ins' }).click()
  await expect(page.getByRole('heading', { name: 'Check-ins' })).toBeVisible()
  await page.getByRole('button', { name: /Aya Mansour/ }).click()

  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: /^Workout/ }).click()
  await expect(dialog.getByText('(deleted)').first()).toBeVisible()
  await expect(
    dialog
      .getByText(
        'This plan was deleted. The check-in is kept, but there is no plan content to compare against.',
      )
      .first(),
  ).toBeVisible()
})
