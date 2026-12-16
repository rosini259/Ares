import { Buffer } from 'node:buffer'
import { expect, test, type Page } from '@playwright/test'

async function closeVisiblePopups(page: Page): Promise<void> {
  const closeButtons = page.getByRole('button', { name: 'Close notification' })
  while ((await closeButtons.count()) > 0) {
    await closeButtons.first().click()
  }
}

test('coach edits the profile and sees the tier badge', async ({ page }) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await closeVisiblePopups(page)

  await expect(page.getByRole('heading', { level: 2, name: 'Profile' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Subscription' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name: 'Toast preferences' })).toBeVisible()
  await expect(page.getByText('pro', { exact: true })).toBeVisible()

  await page.getByLabel('Name').fill('Coach Mina')
  await page.getByLabel('Email').fill('mina@ares.test')
  await page.getByLabel('Bio').fill('Nutrition coach working with busy professionals.')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Profile updated')).toBeVisible()
  await expect(page.getByLabel('Name')).toHaveValue('Coach Mina')
  await expect(page.getByLabel('Email')).toHaveValue('mina@ares.test')
  await expect(page.getByLabel('Bio')).toHaveValue(
    'Nutrition coach working with busy professionals.',
  )
})

test('coach adds a profile photo and opens the photo viewer', async ({ page }) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await closeVisiblePopups(page)

  await expect(page.getByRole('button', { name: 'Add photo' })).toBeVisible()
  const fileChooserPromise = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Add photo' }).click()
  const fileChooser = await fileChooserPromise
  await fileChooser.setFiles({
    name: 'avatar.png',
    mimeType: 'image/png',
    buffer: Buffer.from('avatar'),
  })

  await expect(page.getByRole('button', { name: 'Change photo' })).toBeVisible()
  await page.getByRole('button', { name: 'View Coach Maya profile photo' }).click()

  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: 'Profile photo' })).toBeVisible()
  await expect(dialog.getByRole('img', { name: 'Coach Maya profile photo' })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
})

test('coach turns toast popups off and back on without losing notifications', async ({ page }) => {
  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()

  const popupSwitch = page.getByRole('switch', { name: 'Show toast popups' })
  await expect(popupSwitch).toBeChecked()
  await popupSwitch.focus()
  await page.keyboard.press('Space')
  await expect(page.getByText('Toast popups turned off')).toBeVisible()
  await expect(popupSwitch).not.toBeChecked()

  const sidebar = page.getByRole('navigation', { name: 'Main navigation' })
  await sidebar.getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await expect(page.getByText("Karim Nour's package expired")).not.toBeVisible()

  await sidebar.getByRole('link', { name: 'Notifications' }).click()
  await expect(page.getByRole('heading', { name: 'Notifications' })).toBeVisible()
  const list = page.getByRole('list', { name: 'Notifications' })
  await expect(list.getByText("Karim Nour's package expired")).toBeVisible()

  await sidebar.getByRole('link', { name: 'Settings' }).click()
  await page.getByRole('switch', { name: 'Show toast popups' }).click()
  await expect(page.getByText('Toast popups turned on')).toBeVisible()

  await sidebar.getByRole('link', { name: 'Home' }).click()
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await expect(page.getByText("Karim Nour's package expired")).toBeVisible()
})
