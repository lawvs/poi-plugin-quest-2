import type { StorybookConfig } from '@storybook/react-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.@(js|jsx|ts|tsx)'],

  addons: [
    /**
     * See https://github.com/momocow/poi-plugin-tabex/blob/master/.storybook/addons/story-addon-poooi/preset.js
     * Credit to @momocow
     */
    './addons/poi/preset.mjs',
  ],

  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
}

export default config
