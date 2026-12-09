import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const sourceRoot = path.join(root, 'src')
const exemptDirectory = path.join(sourceRoot, 'components', 'ui')
const extensions = new Set(['.ts', '.tsx'])
const arbitraryValuePattern = /[\w-]+-\[[^\]\s'"`]+\]/g

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      if (fullPath === exemptDirectory) continue
      files.push(...(await collectFiles(fullPath)))
      continue
    }
    if (extensions.has(path.extname(entry.name))) {
      files.push(fullPath)
    }
  }
  return files
}

function findViolations(contents) {
  const violations = []
  for (const match of contents.matchAll(arbitraryValuePattern)) {
    const line = contents.slice(0, match.index).split('\n').length
    violations.push({ line, value: match[0] })
  }
  return violations
}

const files = await collectFiles(sourceRoot)
const findings = []
for (const file of files) {
  const contents = await readFile(file, 'utf8')
  for (const violation of findViolations(contents)) {
    findings.push({ file: path.relative(root, file), ...violation })
  }
}

if (findings.length > 0) {
  console.error('Arbitrary Tailwind values are not allowed outside src/components/ui:')
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} — ${finding.value}`)
  }
  console.error('Use a theme token or an @apply class in src/styles/globals.css instead.')
  process.exit(1)
}

console.log('No arbitrary Tailwind values found.')
