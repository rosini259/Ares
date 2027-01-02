import { Buffer } from 'node:buffer'
import { expect, test, type Page } from '@playwright/test'

const AYA_CLIENT_ID = '283d2513-4bd7-559c-a204-1e607d6b1bd9'
const LANGUAGE_STORAGE_KEY = 'ares-language'
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64',
)

const ARABIC_DIGITS = /[٠-٩]/

async function seedArabic(page: Page): Promise<void> {
  await page.addInitScript(({ key, value }) => window.localStorage.setItem(key, value), {
    key: LANGUAGE_STORAGE_KEY,
    value: 'ar',
  })
}

function isArabicAsset(url: string): boolean {
  const decoded = url.replace(/%2f/gi, '/')
  return /(loadArabic|beiruti|tajawal)/i.test(decoded)
}

test('coach switches to Arabic from Settings with a loader and the choice persists', async ({
  page,
}) => {
  const arabicAssetRequests: string[] = []
  page.on('request', (request) => {
    if (isArabicAsset(request.url())) {
      arabicAssetRequests.push(request.url())
    }
  })
  await page.route('**/*', async (route) => {
    if (isArabicAsset(route.request().url())) {
      await new Promise((resolve) => setTimeout(resolve, 400))
    }
    await route.continue()
  })

  await page.goto('/settings')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  expect(arabicAssetRequests).toEqual([])

  await page.getByRole('button', { name: 'العربية' }).click()
  await expect(page.getByText('Loading language…')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'الإعدادات' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  expect(await page.evaluate((key) => window.localStorage.getItem(key), LANGUAGE_STORAGE_KEY)).toBe(
    'ar',
  )
  expect(arabicAssetRequests.length).toBeGreaterThan(0)

  const headingFont = await page
    .getByRole('heading', { level: 1 })
    .evaluate((element) => getComputedStyle(element).fontFamily)
  expect(headingFont).toContain('Beiruti')
  const bodyFont = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(bodyFont).toContain('Tajawal')

  const navigation = page.getByRole('navigation', { name: 'التنقل الرئيسي' })
  await expect(navigation).toBeVisible()
  const navBox = await navigation.boundingBox()
  const viewportWidth = page.viewportSize()?.width ?? 1280
  expect(navBox).not.toBeNull()
  expect(navBox!.x).toBeGreaterThan(viewportWidth / 2)

  await page.reload()
  await expect(page.getByRole('heading', { name: 'الإعدادات' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')

  await page.getByRole('button', { name: 'English' }).click()
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  expect(await page.evaluate((key) => window.localStorage.getItem(key), LANGUAGE_STORAGE_KEY)).toBe(
    'en',
  )
})

test('Arabic shell, home, clients and client overview show Arabic copy and Arabic-Indic digits', async ({
  page,
}) => {
  await seedArabic(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'الرئيسية' })).toBeVisible()
  await expect(page.getByText('العملاء النشطون', { exact: true })).toBeVisible()
  const main = page.locator('#main-content')
  await expect(main.getByText('٥', { exact: true })).toBeVisible()
  await expect(main.getByText('$٧٤٥', { exact: true })).toBeVisible()
  await expect(main.getByText('الإيرادات الشهرية المقدّرة · $١٤٩ لكل عميل')).toBeVisible()
  await expect(main.getByText('٧ متابعات تحتاج إلى مراجعتك.')).toBeVisible()
  const navigation = page.getByRole('navigation', { name: 'التنقل الرئيسي' })
  await expect(navigation).toBeVisible()
  await expect(navigation.getByText('٥', { exact: true })).toBeVisible()
  await expect(navigation.getByLabel('٥ إشعارات نشطة')).toBeVisible()

  await page.goto('/clients')
  await expect(page.getByRole('heading', { name: 'العملاء' })).toBeVisible()
  await expect(page.getByPlaceholder('ابحث عن العملاء')).toBeVisible()
  await expect(page.getByRole('button', { name: 'إضافة عميل' })).toBeVisible()
  const table = page.getByRole('table')
  await expect(table.getByRole('columnheader', { name: 'الاسم' })).toBeVisible()
  expect(await table.innerText()).toMatch(ARABIC_DIGITS)

  await page.goto(`/clients/${AYA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'العميل', level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'نظرة عامة' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'التقدم' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'المتابعات' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'الخطط' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'الملاحظات' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'تغيّر الوزن' })).toBeVisible()
  expect(
    await page
      .getByText(/٧٠ كجم/)
      .first()
      .textContent(),
  ).toMatch(ARABIC_DIGITS)
})

test('Arabic plan builder, check-ins, notifications and subscriptions use localized copy', async ({
  page,
}) => {
  await seedArabic(page)

  await page.goto('/plan-builder')
  await expect(page.getByRole('heading', { name: 'منشئ الخطط' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'خطة جديدة' })).toBeVisible()

  await page.goto('/check-ins')
  await expect(page.getByRole('heading', { name: 'المتابعات' })).toBeVisible()
  const statusFilter = page.getByRole('group', { name: 'تصفية المتابعات حسب الحالة' })
  await expect(statusFilter.getByRole('button', { name: 'بانتظار المراجعة' })).toBeVisible()
  await expect(statusFilter.getByRole('button', { name: 'تمت المراجعة' })).toBeVisible()
  expect(await page.getByRole('main').innerText()).toMatch(ARABIC_DIGITS)

  await page.goto('/notifications')
  await expect(page.getByRole('heading', { name: 'الإشعارات' })).toBeVisible()
  const filters = page.getByRole('group', { name: 'التصفية حسب النوع' })
  await expect(filters.getByRole('button', { name: 'خطة متأخرة', exact: true })).toBeVisible()
  const notifications = page.getByRole('list', { name: 'الإشعارات', exact: true })
  await expect(notifications.getByText('انتهت باقة Karim Nour')).toBeVisible()
  await expect(notifications.getByText('تأخرت نقطة مراجعة خطة التمرين لـ Karim Nour')).toBeVisible()

  await page.goto('/subscriptions')
  await expect(page.getByRole('heading', { name: 'الاشتراكات' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'عروضك' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'عرض جديد' })).toBeVisible()
  expect(await page.getByRole('main').innerText()).toMatch(ARABIC_DIGITS)
})

test('progress charts mirror in Arabic with a reversed X axis and right-side Y axis', async ({
  page,
}) => {
  await seedArabic(page)
  await page.goto(`/clients/${AYA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await page.getByRole('button', { name: 'التقدم' }).click()
  await expect(page.getByText('التغيير لكل متابعة')).toBeVisible()
  await expect(page.getByText('٧٠ كجم ← ٦٨.٥ كجم')).toBeVisible()

  const wrappers = page.locator('.recharts-wrapper')
  const wrapperCount = await wrappers.count()
  expect(wrapperCount).toBeGreaterThanOrEqual(2)

  for (let index = 0; index < wrapperCount; index += 1) {
    const wrapper = wrappers.nth(index)
    const wrapperBox = await wrapper.boundingBox()
    const yAxis = wrapper.locator('.recharts-yAxis')
    const yAxisBox = await yAxis.boundingBox()
    expect(wrapperBox).not.toBeNull()
    expect(yAxisBox).not.toBeNull()
    expect(yAxisBox!.x).toBeGreaterThan(wrapperBox!.x + wrapperBox!.width / 2)
  }

  const weightChart = wrappers.first()
  const xTicks = weightChart.locator('.recharts-xAxis-tick-labels text')
  await expect(xTicks.first()).toBeVisible()
  const tickData = await xTicks.evaluateAll((nodes) =>
    nodes.map((node) => ({
      text: node.textContent ?? '',
      x: node.getBoundingClientRect().x,
    })),
  )
  expect(tickData.length).toBeGreaterThanOrEqual(2)
  let previousTickX: number | null = null
  for (const tick of tickData) {
    expect(tick.text).toMatch(ARABIC_DIGITS)
    if (previousTickX !== null) {
      expect(tick.x).toBeLessThan(previousTickX)
    }
    previousTickX = tick.x
  }

  const yTickTexts = await weightChart.locator('.recharts-yAxis-tick-labels text').allTextContents()
  expect(yTickTexts.join(' ')).toMatch(ARABIC_DIGITS)
})

test('Arabic date inputs stay Western while displayed dates use Arabic-Indic digits', async ({
  page,
}) => {
  await seedArabic(page)
  await page.goto(`/clients/${AYA_CLIENT_ID}`)
  await expect(page.getByRole('heading', { name: 'Aya Mansour' })).toBeVisible()
  await page.getByRole('button', { name: 'التقدم' }).click()
  await expect(page.getByText('التغيير لكل متابعة')).toBeVisible()

  await page.getByRole('button', { name: 'إضافة صورة' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('heading', { name: 'إضافة صورة تقدم' })).toBeVisible()
  await dialog.locator('input[type="file"]').setInputFiles({
    name: 'progress.png',
    mimeType: 'image/png',
    buffer: PNG_1X1,
  })
  await expect(dialog.getByRole('img', { name: 'معاينة التقدم' })).toBeVisible()

  const dateInput = dialog.getByLabel('التاريخ')
  await dateInput.fill('2027-01-16')
  await expect(dateInput).toHaveValue('2027-01-16')
  await dialog.getByLabel('ملاحظات (اختياري)').fill('اختبار التاريخ')
  await dialog.getByRole('button', { name: 'إضافة صورة' }).click()

  await expect(page.getByText('تمت إضافة صورة التقدم')).toBeVisible()
  await expect(dialog).not.toBeVisible()
  const newFigure = page.locator('figure', { hasText: 'اختبار التاريخ' })
  await expect(newFigure).toHaveCount(1)
  await expect(newFigure.locator('img')).toHaveAttribute('alt', 'التقدم في ٢٠٢٧-٠١-١٦')
})
