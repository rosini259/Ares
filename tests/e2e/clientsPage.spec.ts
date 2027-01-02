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
  await page.getByRole('button', { name: 'Active', exact: true }).click()
  await expect(page.getByText('E2E Client', { exact: true })).toBeVisible()
})

test('coach sees a loading fallback while a client page chunk loads', async ({ page }) => {
  const gate: { release?: () => void } = {}
  const chunkGate = new Promise<void>((resolve) => {
    gate.release = resolve
  })
  // The production build preloads the route-definition chunk from index.html;
  // blocking it stops the app from booting, so delay only the lazy page chunk.
  const html = await (await page.request.get('/')).text()
  const preloadedRouteChunks = new Set(
    [...html.matchAll(/\/assets\/_clientId-[^"]+\.js/g)].map((match) => match[0]),
  )
  await page.route(
    /\/src\/routes\/clients\/\$clientId\.tsx\?.*tsr-split=component|\/assets\/_clientId-[^/]+\.js$/,
    async (route) => {
      const pathname = new URL(route.request().url()).pathname
      if (preloadedRouteChunks.has(pathname)) {
        await route.continue()
        return
      }
      await chunkGate
      await route.continue()
    },
  )

  try {
    await page.goto('/clients/283d2513-4bd7-559c-a204-1e607d6b1bd9', { waitUntil: 'commit' })
    const pending = page.getByRole('region', { name: 'Loading page' })
    await expect(pending).toBeVisible()
    await expect(pending).toHaveAttribute('aria-busy', 'true')
    gate.release?.()
    await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  } finally {
    gate.release?.()
  }
})

test('coach filters clients by tags and sorts by name', async ({ page }) => {
  await page.goto('/clients')
  await expect(page.getByRole('heading', { name: 'Clients' })).toBeVisible()

  const table = page.getByRole('table')
  const rows = table.locator('tbody tr')
  await expect(rows).toHaveCount(5)

  const tags = page.getByRole('group', { name: 'Tags' })
  await tags.getByRole('button', { name: 'Strength', exact: true }).click()
  await expect(rows).toHaveCount(2)
  await expect(rows.nth(0).getByRole('link', { name: 'Omar Haddad' })).toBeVisible()
  await expect(rows.nth(1).getByRole('link', { name: 'Hany Farouk' })).toBeVisible()

  await tags.getByRole('button', { name: 'VIP', exact: true }).click()
  await expect(rows).toHaveCount(1)
  await expect(rows.nth(0).getByRole('link', { name: 'Omar Haddad' })).toBeVisible()

  await tags.getByRole('button', { name: 'VIP', exact: true }).click()
  await tags.getByRole('button', { name: 'Strength', exact: true }).click()
  await expect(rows).toHaveCount(5)

  const nameHeader = table.getByRole('columnheader', { name: 'Name' })
  const sortButton = table.getByRole('button', { name: 'Name' })
  await sortButton.click()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'ascending')
  await expect(rows.nth(0).getByRole('link', { name: 'Aya Mansour' })).toBeVisible()

  await sortButton.click()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'descending')
  await expect(rows.nth(0).getByRole('link', { name: 'Tarek Zaki' })).toBeVisible()

  await sortButton.click()
  await expect(nameHeader).toHaveAttribute('aria-sort', 'none')
  await expect(rows.nth(0).getByRole('link', { name: 'Aya Mansour' })).toBeVisible()
})

test('coach sees new client activity on the Client Page Overview', async ({ page }) => {
  await page.goto('/clients')
  await page.getByRole('button', { name: 'Add client' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Name').fill('Activity Client')
  await dialog.getByLabel('Phone').fill('+201000000010')
  await dialog.getByLabel('Email').fill('activity@example.test')
  await dialog.getByRole('button', { name: 'Create client' }).click()
  await expect(page.getByText('Client created')).toBeVisible()

  await page.getByRole('link', { name: 'Activity Client' }).click()
  await expect(page.getByRole('heading', { name: 'Activity Client' })).toBeVisible()
  const activitySection = page.getByRole('region', { name: 'Activity' })
  await expect(activitySection.getByText('Client created')).toBeVisible()

  await page.getByRole('button', { name: 'Notes' }).click()
  const noteTextarea = page.getByRole('textbox', { name: /Private note about Activity Client/ })
  await noteTextarea.fill('Prefers morning check-ins.')
  await page.getByRole('button', { name: 'Save note' }).click()
  await expect(page.getByText('Note saved')).toBeVisible()

  await page.getByRole('button', { name: 'Overview' }).click()
  await expect(activitySection.getByText('Coach notes updated')).toBeVisible()
})
