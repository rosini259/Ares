import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const CLIENT_ID = '283d2513-4bd7-559c-a204-1e607d6b1bd9'

const ROUTES = [
  '/',
  '/clients',
  `/clients/${CLIENT_ID}`,
  '/plan-builder',
  '/check-ins',
  '/notifications',
  '/subscriptions',
  '/settings',
] as const

const THEME_STORAGE_KEY = 'ares-theme'

function axe(page: Page) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
}

for (const theme of ['light', 'dark'] as const) {
  for (const route of ROUTES) {
    test(`no serious or critical axe violations on ${route} (${theme})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript(({ key, value }) => window.localStorage.setItem(key, value), {
        key: THEME_STORAGE_KEY,
        value: theme,
      })
      await page.goto(route)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      await page.waitForTimeout(700)

      const results = await axe(page).analyze()
      const serious = results.violations.filter(
        (violation) => violation.impact === 'critical' || violation.impact === 'serious',
      )
      expect(serious).toEqual([])
    })
  }
}

test('skip link moves focus to the main content region', async ({ page, browserName }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Home' })).toBeVisible()

  const skipLink = page.getByRole('link', { name: 'Skip to main content' })
  if (browserName === 'webkit') {
    // WebKit follows Safari's default: Tab skips links unless full keyboard access is on.
    await skipLink.focus()
  } else {
    await page.keyboard.press('Tab')
  }
  await expect(skipLink).toBeFocused()

  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})
