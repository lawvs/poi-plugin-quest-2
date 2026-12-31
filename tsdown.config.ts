import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: { index: 'src/index.ts' },
  outDir: 'dist',
  format: ['cjs'],
  deps: {
    neverBundle: [
      'react',
      'react/jsx-runtime',
      'react-dom',
      'styled-components',
      'i18next',
      'react-i18next',
      /^@blueprintjs\//,
    ],
    onlyBundle: false,
  },
  outExtensions: () => ({ js: '.js' }),
  sourcemap: true,
  treeshake: true,
  shims: false,
  target: false,
})
