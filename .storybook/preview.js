// @ts-check
import { createI18nDecorator } from './addons/poi/i18n'
import { i18nResources } from '../i18n'

export const parameters = {
  options: {
    showPanel: false,
  },
}

export const decorators = [
  createI18nDecorator({
    options: {
      debug: true,
      resources: i18nResources,
    },
  }),
]
