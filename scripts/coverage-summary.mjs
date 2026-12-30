import { appendFile, readFile } from 'node:fs/promises'
import path from 'node:path'

const summaryPath = path.resolve(import.meta.dirname, '..', 'coverage', 'coverage-summary.json')

let summary
try {
  summary = JSON.parse(await readFile(summaryPath, 'utf8'))
} catch {
  console.log('Coverage summary not found; skipping the coverage report.')
  process.exit(0)
}

const total = summary.total
const metrics = [
  ['Statements', total.statements],
  ['Branches', total.branches],
  ['Functions', total.functions],
  ['Lines', total.lines],
]
const report = [
  '### Coverage',
  '',
  '| Metric | Percent | Covered / Total |',
  '| --- | --- | --- |',
  ...metrics.map(
    ([label, metric]) => `| ${label} | ${metric.pct}% | ${metric.covered} / ${metric.total} |`,
  ),
  '',
].join('\n')

console.log(report)

if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `${report}\n`, 'utf8')
}
