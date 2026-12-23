import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'

const tests = 'resources/assets/tests'
export default defineConfig({
  resolve: {
    alias: {
      // Use Vite's ESM entry so useImmer and enableMapSet share one Immer instance.
      'use-immer': 'use-immer/dist/use-immer.module.js',
      '@': resolve('resources/assets/src'),
      ...Object.fromEntries(
        ['reaptcha', 'skinview-utils', 'skinview3d'].map(name => [
          name, resolve(tests, '__mocks__', name),
        ]),
      ),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    mockReset: true,
    setupFiles: [tests + '/setup.ts'],
    include: [tests + '/**/*.test.{ts,tsx}'],
    maxWorkers: 2,
  },
})
