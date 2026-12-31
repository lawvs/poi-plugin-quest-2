// @ts-check
import { MINIMAL_VIEWPORTS } from 'storybook/viewport'
import { withPoiTheme, POI_THEMES } from './themes'

export const parameters = {
  viewport: {
    options: {
      ...MINIMAL_VIEWPORTS,
      'poiFullHDCanvas100%': {
        name: 'Poi Full HD, Canvas 100% ',
        styles: {
          width: '700px', // 1920 - 1200
          height: '100%',
        },
      },
    },
  },
  backgrounds: {
    options: Object.fromEntries(
      Object.entries(POI_THEMES).map(([key, theme]) => [
        key,
        { name: theme.name, value: theme.background },
      ]),
    ),
  },
}

export const initialGlobals = {
  viewport: {
    value: 'poiFullHDCanvas100%',
    isRotated: false,
  },
  backgrounds: {
    value: 'poiDark',
  },
  locale: 'en-US',
}

export const globalTypes = {
  locale: {
    name: 'Locale',
    description: 'Internationalization locale',
    toolbar: {
      icon: 'globe',
      items: [
        { value: 'zh-CN', right: '🇨🇳', title: '简体中文' },
        { value: 'zh-TW', right: '🇹🇼', title: '正體中文' },
        { value: 'ja-JP', right: '🇯🇵', title: '日本語' },
        { value: 'en-US', right: '🇺🇸', title: 'English' },
        { value: 'ko-KR', right: '🇰🇷', title: '한국어' },
      ],
    },
  },
}

export const decorators = [withPoiTheme]
