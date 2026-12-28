import { expect, test } from '@playwright/test'

test('coach sees live dashboard metrics and links to clients and check-ins', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()

  const clientsCard = page.getByText('Active clients', { exact: true }).locator('xpath=..')
  await expect(clientsCard.getByText('5', { exact: true })).toBeVisible()

  const revenueCard = page.getByText('monthly revenue', { exact: true }).locator('xpath=..')
  await expect(revenueCard.getByText('$745', { exact: true })).toBeVisible()
  await expect(revenueCard.getByText('Estimated monthly · $149 per client')).toBeVisible()
  await expect(revenueCard.getByText('pro', { exact: true })).toBeVisible()

  const reviewCard = page.getByText('Check-ins to review', { exact: true }).locator('xpath=..')
  await expect(reviewCard.getByText('7', { exact: true })).toBeVisible()
  await expect(reviewCard.getByText('7 check-ins need your review.')).toBeVisible()

  await page.getByRole('link', { name: 'View all clients' }).click()
  await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()
  await page.getByRole('link', { name: 'Review check-ins' }).click()
  await expect(page.getByRole('heading', { name: 'Check-ins' })).toBeVisible()
})
