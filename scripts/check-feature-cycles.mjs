import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const sourceRoot = path.join(root, 'src')
const featuresRoot = path.join(sourceRoot, 'features')
const extensions = new Set(['.ts', '.tsx'])
const importPattern = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)))
      continue
    }
    if (extensions.has(path.extname(entry.name))) {
      files.push(fullPath)
    }
  }
  return files
}

function featureOf(filePath) {
  const relative = path.relative(featuresRoot, filePath)
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null
  return relative.split(path.sep)[0]
}

function resolveSpecifier(specifier, fromFile) {
  if (specifier.startsWith('@/')) {
    return path.join(sourceRoot, specifier.slice(2))
  }
  if (specifier.startsWith('.')) {
    return path.resolve(path.dirname(fromFile), specifier)
  }
  return null
}

const featureNames = (await readdir(featuresRoot, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

const edges = new Map(featureNames.map((name) => [name, new Set()]))

for (const name of featureNames) {
  const files = await collectFiles(path.join(featuresRoot, name))
  for (const file of files) {
    const contents = await readFile(file, 'utf8')
    for (const match of contents.matchAll(importPattern)) {
      const resolved = resolveSpecifier(match[1], file)
      if (!resolved) continue
      const target = featureOf(resolved)
      if (!target || target === name) continue
      edges.get(name).add(target)
    }
  }
}

function findStronglyConnectedComponents(nodes, graph) {
  let index = 0
  const indices = new Map()
  const lowLinks = new Map()
  const stack = []
  const onStack = new Set()
  const components = []

  function strongConnect(node) {
    indices.set(node, index)
    lowLinks.set(node, index)
    index += 1
    stack.push(node)
    onStack.add(node)

    for (const neighbour of graph.get(node) ?? []) {
      if (!indices.has(neighbour)) {
        strongConnect(neighbour)
        lowLinks.set(node, Math.min(lowLinks.get(node), lowLinks.get(neighbour)))
        continue
      }
      if (onStack.has(neighbour)) {
        lowLinks.set(node, Math.min(lowLinks.get(node), indices.get(neighbour)))
      }
    }

    if (lowLinks.get(node) !== indices.get(node)) return

    const component = []
    let member = stack.pop()
    while (member !== undefined) {
      onStack.delete(member)
      component.push(member)
      if (member === node) break
      member = stack.pop()
    }
    components.push(component)
  }

  for (const node of nodes) {
    if (!indices.has(node)) strongConnect(node)
  }
  return components
}

const cycles = findStronglyConnectedComponents(featureNames, edges)
  .filter(
    (component) => component.length > 1 || (edges.get(component[0])?.has(component[0]) ?? false),
  )
  .map((component) => component.sort())

if (cycles.length > 0) {
  console.error('Feature import cycles found:')
  for (const component of cycles) {
    console.error(`  ${component.join(' <-> ')}`)
  }
  console.error('Feature folders must import one direction only.')
  process.exit(1)
}

console.log(`No feature import cycles found across ${featureNames.length} feature folders.`)
