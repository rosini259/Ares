import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'

const baseUrl = process.argv[2]
const outFile = process.argv[3]
if (!baseUrl || !outFile) {
  console.error('Usage: node tests/perf/measure-cdp.mjs <baseUrl> <outFile>')
  process.exit(1)
}

const routes = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'clients', label: 'Clients', path: '/clients' },
  {
    key: 'client-page',
    label: 'Client Page',
    path: '/clients/283d2513-4bd7-559c-a204-1e607d6b1bd9',
  },
  { key: 'plan-builder', label: 'Plan Builder', path: '/plan-builder' },
  { key: 'check-ins', label: 'Check-ins', path: '/check-ins' },
  { key: 'notifications', label: 'Notifications', path: '/notifications' },
  { key: 'subscriptions', label: 'Subscriptions', path: '/subscriptions' },
  { key: 'settings', label: 'Settings', path: '/settings' },
]

const viewports = [
  { key: 'mobile', label: 'Mobile 390x844 (throttled)', width: 390, height: 844, mobile: true },
  { key: 'tablet', label: 'Tablet 768x1024', width: 768, height: 1024, mobile: false },
  { key: 'desktop', label: 'Desktop 1350x940', width: 1350, height: 940, mobile: false },
]

const RUNS = 3

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

function round(value, digits = 2) {
  return Number(value.toFixed(digits))
}

function summarize(runs) {
  const pick = (selector) => runs.map(selector)
  return {
    jsBytes: Math.round(median(pick((run) => run.jsBytes))),
    jsDecodedBytes: Math.round(median(pick((run) => run.jsDecodedBytes))),
    cssBytes: Math.round(median(pick((run) => run.cssBytes))),
    fontBytes: Math.round(median(pick((run) => run.fontBytes))),
    lcpMs: round(median(pick((run) => run.lcpMs))),
    cls: round(median(pick((run) => run.cls)), 4),
    inpMs: round(median(pick((run) => run.inpMs ?? 0))),
    jsFiles: runs[0].jsFiles,
  }
}

const browser = await chromium.launch()
const output = {
  measuredAt: new Date().toISOString(),
  baseUrl,
  method: {
    runs: RUNS,
    aggregation: 'median',
    mobileThrottling:
      'CDP Network.emulateNetworkConditions 150ms RTT, 1.6Mbps down, 750kbps up; CPU 4x',
    interaction: 'Click the top-bar theme toggle, then Event Timing duration',
    bytes:
      'PerformanceResourceTiming encodedBodySize (gzip transfer payload without headers); fonts are woff2',
  },
  viewports: {},
}

try {
  for (const viewport of viewports) {
    output.viewports[viewport.key] = { label: viewport.label, routes: {} }
    for (const route of routes) {
      const runs = []
      for (let runIndex = 0; runIndex < RUNS; runIndex += 1) {
        const context = await browser.newContext({
          viewport: { width: viewport.width, height: viewport.height },
          isMobile: viewport.mobile,
          hasTouch: viewport.mobile,
        })
        const page = await context.newPage()
        const cdp = await context.newCDPSession(page)
        await cdp.send('Network.enable')
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
        if (viewport.mobile) {
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 150,
            downloadThroughput: (1.6 * 1024 * 1024) / 8,
            uploadThroughput: (750 * 1024) / 8,
          })
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
        }

        await page.addInitScript(() => {
          window.__perfObserved = { lcp: 0, cls: 0, eventDurations: [] }
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__perfObserved.lcp = Math.max(window.__perfObserved.lcp, entry.startTime)
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) {
                window.__perfObserved.cls += entry.value
              }
            }
          }).observe({ type: 'layout-shift', buffered: true })
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              window.__perfObserved.eventDurations.push(entry.duration)
            }
          }).observe({ type: 'event', buffered: true, durationThreshold: 16 })
        })

        const response = await page.goto(`${baseUrl}${route.path}`, { waitUntil: 'networkidle' })
        if (!response || !response.ok()) {
          throw new Error(`Navigation failed for ${route.path}: ${response?.status()}`)
        }
        await page.waitForSelector('h1')
        await page.waitForTimeout(350)
        await page.evaluate(() => document.fonts.ready)

        const beforeInteraction = await page.evaluate(() => {
          const resources = performance.getEntriesByType('resource').map((entry) => ({
            name: new URL(entry.name).pathname,
            encodedBodySize: entry.encodedBodySize,
            decodedBodySize: entry.decodedBodySize,
          }))
          const sum = (extension, field) =>
            resources
              .filter((entry) => entry.name.endsWith(extension))
              .reduce((total, entry) => total + entry[field], 0)
          const jsFiles = resources
            .filter((entry) => entry.name.endsWith('.js'))
            .map((entry) => entry.name)
          return {
            jsBytes: sum('.js', 'encodedBodySize'),
            jsDecodedBytes: sum('.js', 'decodedBodySize'),
            cssBytes: sum('.css', 'encodedBodySize'),
            fontBytes: sum('.woff2', 'encodedBodySize'),
            jsFiles,
            lcpMs: window.__perfObserved.lcp,
            cls: window.__perfObserved.cls,
          }
        })

        const themeToggle = page.locator('button[aria-label^="Switch to"]').first()
        await themeToggle.click({ force: true })
        await page.waitForTimeout(200)
        const eventDurations = await page.evaluate(() => window.__perfObserved.eventDurations)
        const inpMs = eventDurations.length > 0 ? Math.max(...eventDurations) : null

        runs.push({ ...beforeInteraction, inpMs })
        await context.close()
      }
      output.viewports[viewport.key].routes[route.key] = {
        label: route.label,
        path: route.path,
        ...summarize(runs),
      }
      const summary = output.viewports[viewport.key].routes[route.key]
      console.log(
        `${viewport.key.padEnd(8)} ${route.key.padEnd(14)} JS ${summary.jsBytes} CSS ${summary.cssBytes} fonts ${summary.fontBytes} LCP ${summary.lcpMs}ms`,
      )
    }
  }
} finally {
  await browser.close()
}

await mkdir(dirname(outFile), { recursive: true })
await writeFile(outFile, `${JSON.stringify(output, null, 2)}\n`)
console.log(`Wrote ${outFile}`)
