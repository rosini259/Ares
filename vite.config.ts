import { defineConfig, type Plugin } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import path from 'node:path'

const CRITICAL_ROUTE_FACADES = [
  '/src/routes/index.tsx?tsr-split=component',
  '/src/routes/clients/index.tsx?tsr-split=component',
]
const LATIN_FONT_PATTERN = /(?:cabin|montserrat)-latin-wght-normal/

function normalizePath(filePath: string): string {
  return filePath.replaceAll('\\', '/')
}

function ResourceHintsPlugin(): Plugin {
  return {
    name: 'ares-resource-hints',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const bundle = ctx.bundle
        if (!bundle) return
        const assets = Object.values(bundle)
        const latinFonts = assets.filter(
          (asset) =>
            asset.type === 'asset' &&
            asset.fileName.endsWith('.woff2') &&
            LATIN_FONT_PATTERN.test(asset.fileName),
        )
        const criticalRouteChunks = assets.filter((asset) => {
          if (asset.type !== 'chunk' || !asset.isDynamicEntry || !asset.facadeModuleId) {
            return false
          }
          const facade = normalizePath(asset.facadeModuleId)
          return CRITICAL_ROUTE_FACADES.some((suffix) => facade.endsWith(suffix))
        })
        return [
          ...latinFonts.map((font) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${font.fileName}`,
              crossorigin: true,
            },
            injectTo: 'head' as const,
          })),
          ...criticalRouteChunks.map((chunk) => ({
            tag: 'link',
            attrs: {
              rel: 'modulepreload',
              href: `/${chunk.fileName}`,
              crossorigin: true,
            },
            injectTo: 'head' as const,
          })),
        ]
      },
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [
    tanstackRouter({ autoCodeSplitting: mode !== 'test' }),
    react(),
    tailwindcss(),
    ResourceHintsPlugin(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    env: { TZ: 'Africa/Cairo' },
    testTimeout: 15000,
    setupFiles: ['./tests/setup.ts'],
    include: [
      'tests/unit/**/*.{test,spec}.{ts,tsx}',
      'tests/integration/**/*.{test,spec}.{ts,tsx}',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/routeTree.gen.ts',
        'src/main.tsx',
        'src/data/types.ts',
        'src/data/fixtures/**',
      ],
    },
  },
}))
