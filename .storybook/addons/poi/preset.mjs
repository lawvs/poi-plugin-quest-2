// @ts-check
import { fileURLToPath } from 'node:url'

export const previewAnnotations = (entry = []) => {
  return [...entry, fileURLToPath(new URL('./preview.js', import.meta.url))]
}
