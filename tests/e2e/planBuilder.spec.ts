import { expect, test } from '@playwright/test'
import { firstOfNextMonth } from '../helpers/checkpointDates'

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
  const targetDate = firstOfNextMonth()
  const monthLabel = targetDate.toLocaleString('en-US', { month: 'long', year: 'numeric' })
  const dayLabel = targetDate.toLocaleString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
  for (let i = 0; i < 12; i += 1) {
    if (await page.getByText(monthLabel, { exact: true }).isVisible()) {
      break
    }
    await nextMonth.click()
  }
  await page.getByRole('button', { name: new RegExp(dayLabel) }).click()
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
  await page
    .getByRole('group', { name: 'Aya Mansour sections' })
    .getByRole('button', { name: 'Plans' })
    .click()
  await expect(page.getByRole('heading', { name: 'Plans', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'E2E Strength Program' })).toBeVisible()

  await page.getByRole('button', { name: 'Edit E2E Strength Program' }).click()
  const editDialog = page.getByRole('dialog', { name: 'Edit E2E Strength Program' })
  await editDialog.getByLabel('Exercise name').first().fill('E2E Squat Heavy')
  await editDialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Plan updated')).toBeVisible()

  await page.getByRole('button', { name: 'Edit E2E Strength Program' }).click()
  const reopenedDialog = page.getByRole('dialog', { name: 'Edit E2E Strength Program' })
  await expect(reopenedDialog.getByLabel('Exercise name').first()).toHaveValue('E2E Squat Heavy')
})

test('coach sees a visible focus ring on plan card actions', async ({ page }) => {
  await page.goto('/plan-builder')
  await expect(page.getByRole('heading', { name: 'Plan Builder' })).toBeVisible()

  let focusedLabel: string | null = null
  for (let press = 0; press < 40; press += 1) {
    await page.keyboard.press('Tab')
    focusedLabel = await page.evaluate(() =>
      document.activeElement instanceof HTMLElement
        ? document.activeElement.getAttribute('aria-label')
        : null,
    )
    if (focusedLabel?.startsWith('Edit ')) {
      break
    }
  }

  expect(focusedLabel).toMatch(/^Edit /)

  // The button animates `outline` through `transition-all`, so wait for the end state.
  await page.waitForFunction(() => {
    if (!(document.activeElement instanceof HTMLElement)) {
      return false
    }
    const style = window.getComputedStyle(document.activeElement)
    return (
      style.outlineStyle === 'solid' &&
      style.outlineWidth === '2px' &&
      style.outlineOffset === '2px'
    )
  })

  const ring = await page.evaluate(() => {
    const element = document.activeElement
    if (!(element instanceof HTMLElement)) {
      return null
    }
    const style = window.getComputedStyle(element)
    const probe = document.createElement('span')
    probe.style.color = 'hsl(var(--accent))'
    document.body.append(probe)
    const accent = window.getComputedStyle(probe).color
    probe.remove()
    return {
      outlineColor: style.outlineColor,
      borderColor: style.borderColor,
      accent,
    }
  })

  expect(ring).not.toBeNull()
  expect(ring?.outlineColor).toBe(ring?.accent)
  expect(ring?.outlineColor).not.toBe(ring?.borderColor)
})
