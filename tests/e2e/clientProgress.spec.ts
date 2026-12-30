import { Buffer } from 'node:buffer'
import { expect, test } from '@playwright/test'

const AYA_CLIENT_ID = '283d2513-4bd7-559c-a204-1e607d6b1bd9'
const LINA_CLIENT_ID = 'f04d5670-633b-5080-8c28-b3e81c657c6f'
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)

test('coach records a measurement and a progress photo on the Progress tab', async ({ page }) => {
  await page.goto(`/clients/${AYA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await page.getByRole('button', { name: 'Progress' }).click()
  await expect(page.getByText('70 kg → 68.5 kg')).toBeVisible()
  await expect(page.getByText('Change per check-in')).toBeVisible()

  await page.getByRole('button', { name: 'Add measurement' }).click()
  const measurementDialog = page.getByRole('dialog')
  await expect(measurementDialog.getByRole('heading', { name: 'Add measurement' })).toBeVisible()
  await measurementDialog.getByLabel('Date').fill('2027-01-15')
  await measurementDialog.getByLabel('Waist (cm)').fill('75')
  await measurementDialog.getByLabel('Chest (cm)').fill('94')
  await measurementDialog.getByLabel('Hips (cm)').fill('93')
  await measurementDialog.getByLabel('Arms (cm)').fill('31')
  await measurementDialog.getByLabel('Thighs (cm)').fill('54')
  await measurementDialog.getByRole('button', { name: 'Add measurement' }).click()
  await expect(page.getByText('Measurement added')).toBeVisible()
  await expect(measurementDialog).not.toBeVisible()

  await page.getByRole('button', { name: 'Add photo' }).click()
  const photoDialog = page.getByRole('dialog')
  await expect(photoDialog.getByRole('heading', { name: 'Add progress photo' })).toBeVisible()
  await photoDialog.locator('input[type="file"]').setInputFiles({
    name: 'progress.png',
    mimeType: 'image/png',
    buffer: PNG_1X1,
  })
  await expect(photoDialog.getByRole('img', { name: 'Progress preview' })).toBeVisible()
  await photoDialog.getByLabel('Date').fill('2027-01-16')
  await photoDialog.getByLabel('Notes (optional)').fill('Front progress')
  await photoDialog.getByRole('button', { name: 'Add photo' }).click()
  await expect(page.getByText('Progress photo added')).toBeVisible()
  await expect(photoDialog).not.toBeVisible()

  const newPhoto = page.locator('figure', { hasText: 'Front progress' })
  await expect(newPhoto).toHaveCount(1)
  await expect(newPhoto.locator('img')).toHaveAttribute('alt', /^Progress on/)

  await page.getByRole('button', { name: 'Overview' }).click()
  const activity = page.getByRole('region', { name: 'Activity' })
  await expect(activity.getByText('Body measurement added')).toBeVisible()
  await expect(activity.getByText('Progress photo added')).toBeVisible()
})

test('coach switches a compliance card to the 90-day window', async ({ page }) => {
  await page.goto(`/clients/${LINA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'Lina Saleh' })).toBeVisible()
  await page.getByRole('button', { name: 'Plans' }).click()

  const heading = page.getByRole('heading', { name: 'Cardio compliance' })
  await expect(heading).toBeVisible()
  const card = heading.locator('xpath=../..')
  await expect(card.getByText('1 of 7 periods checked in')).toBeVisible()

  await card.getByRole('button', { name: '90 days' }).click()
  await expect(card.getByRole('button', { name: '90 days' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(card.getByText('0 of 1 items on plan')).toBeVisible()
  await expect(card.getByText('1 of 90 periods checked in')).toBeVisible()
})
