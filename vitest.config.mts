import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    clearMocks: true,
    include: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      include: ['src/*.ts'],
    },
  },
})
