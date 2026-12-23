import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'

const baseUrl = process.argv[2]
const outDirArg = process.argv[3]
if (!baseUrl || !outDirArg) {
  console.error('Usage: node tests/perf/measure-lighthouse.mjs <baseUrl> <outDir>')
  process.exit(1)
}
const outDir = resolve(outDirArg)

const routes = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'clients', label: 'Clients', path: '/clients' },
]

const viewports = [
  {
    key: 'mobile',
    label: 'Mobile 390x844 (mobile throttling)',
    args: [
      '--form-factor=mobile',
      '--screenEmulation.mobile=true',
      '--screenEmulation.width=390',
      '--screenEmulation.height=844',
      '--screenEmulation.deviceScaleFactor=1',
      '--throttling-method=simulate',
    ],
  },
  {
    key: 'tablet',
    label: 'Tablet 768x1024',
    args: [
      '--preset=desktop',
      '--screenEmulation.mobile=false',
      '--screenEmulation.width=768',
      '--screenEmulation.height=1024',
      '--screenEmulation.deviceScaleFactor=1',
    ],
  },
  {
    key: 'desktop',
    label: 'Desktop 1350x940',
    args: [
      '--preset=desktop',
      '--screenEmulation.mobile=false',
      '--screenEmulation.width=1350',
      '--screenEmulation.height=940',
      '--screenEmulation.deviceScaleFactor=1',
    ],
  },
]

const RUNS = 3
const lighthouseCli = resolve('node_modules/lighthouse/cli/index.js')
const chromePath = process.env.CHROME_PATH ?? chromium.executablePath()

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.floor(sorted.length / 2)]
}

function round(value, digits = 2) {
  return Number(value.toFixed(digits))
}

function runLighthouse(url, extraArgs, outputPath) {
  return new Promise((resolvePromise, reject) => {
    const args = [
      lighthouseCli,
      url,
      '--output=json',
      `--output-path=${outputPath}`,
      '--quiet',
      '--chrome-flags=--headless=new --no-sandbox --disable-gpu',
      '--only-categories=performance,accessibility,best-practices,seo',
      ...extraArgs,
    ]
    const child = spawn(process.execPath, args, {
      env: { ...process.env, CHROME_PATH: chromePath },
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let stderr = ''
    child.stderr.on('data', (chunk) => {
      stderr += chunk
    })
    const timeout = setTimeout(() => {
      child.kill()
      reject(new Error(`Lighthouse timed out for ${url}`))
    }, 180_000)
    child.on('error', reject)
    child.on('exit', (code) => {
      clearTimeout(timeout)
      if (code === 0) {
        resolvePromise()
      } else {
        reject(new Error(`Lighthouse exited ${code} for ${url}: ${stderr}`))
      }
    })
  })
}

function extractMetrics(result) {
  return {
    performance: Math.round(result.categories.performance.score * 100),
    accessibility: Math.round(result.categories.accessibility.score * 100),
    bestPractices: Math.round(result.categories['best-practices'].score * 100),
    seo: Math.round(result.categories.seo.score * 100),
    lcpMs: round(result.audits['largest-contentful-paint'].numericValue),
    cls: round(result.audits['cumulative-layout-shift'].numericValue, 4),
    tbtMs: round(result.audits['total-blocking-time'].numericValue),
  }
}

const summary = {
  measuredAt: new Date().toISOString(),
  baseUrl,
  method: {
    lighthouse: '13.8.0',
    runs: RUNS,
    aggregation: 'median of 3',
    chrome: 'Playwright Chromium headless',
    mobile: '390x844, mobile form factor, simulated mobile throttling',
    tablet: '768x1024, desktop form factor and throttling',
    desktop: '1350x940, desktop form factor and throttling',
    categories: ['performance', 'accessibility', 'best-practices', 'seo'],
  },
  viewports: {},
}

for (const viewport of viewports) {
  const viewportDir = join(outDir, viewport.key)
  await mkdir(viewportDir, { recursive: true })
  summary.viewports[viewport.key] = { label: viewport.label, routes: {} }
  for (const route of routes) {
    const runs = []
    for (let runIndex = 1; runIndex <= RUNS; runIndex += 1) {
      const outputPath = join(viewportDir, `${route.key}-run${runIndex}.json`)
      const url = `${baseUrl}${route.path}`
      await runLighthouse(url, viewport.args, outputPath)
      const result = JSON.parse(await readFile(outputPath, 'utf8'))
      const metrics = extractMetrics(result)
      runs.push(metrics)
      console.log(
        `${viewport.key.padEnd(8)} ${route.key.padEnd(8)} run ${runIndex}: perf ${metrics.performance} a11y ${metrics.accessibility} bp ${metrics.bestPractices} seo ${metrics.seo} LCP ${metrics.lcpMs}ms CLS ${metrics.cls} TBT ${metrics.tbtMs}ms`,
      )
    }
    const medianMetrics = {}
    for (const field of [
      'performance',
      'accessibility',
      'bestPractices',
      'seo',
      'lcpMs',
      'cls',
      'tbtMs',
    ]) {
      medianMetrics[field] = median(runs.map((run) => run[field]))
    }
    summary.viewports[viewport.key].routes[route.key] = {
      label: route.label,
      path: route.path,
      ...medianMetrics,
      runs,
    }
  }
}

await writeFile(join(outDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
console.log(`Wrote ${join(outDir, 'summary.json')}`)
