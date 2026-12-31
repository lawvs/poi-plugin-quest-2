import { Card } from '@blueprintjs/core'
import React from 'react'
import styled from 'styled-components'

// See https://github.com/poooi/poi/blob/da75b507e8f67615a39dc4fdb466e34ff5b5bdcf/views/env-parts/theme.es
// See https://github.com/poooi/poi-asset-themes

import 'poi-asset-themes/dist/blueprint/blueprint-normal.css'
import './poi-global.css'

const PoiPluginContainer = styled.div`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
`

const PoiPluginCard = styled(Card)`
  padding: 4px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: auto;
`

export const POI_THEMES = {
  poiDark: {
    name: 'Poi dark',
    background: 'rgb(47, 52, 60)',
    container: ({ children }) => (
      <PoiPluginContainer className="bp5-dark">
        <PoiPluginCard>{children}</PoiPluginCard>
      </PoiPluginContainer>
    ),
  },
}

export const withPoiTheme = (Story, context) => {
  const bg = context.globals.backgrounds
  const themeKey = typeof bg === 'string' ? bg : bg?.value
  const PoiContainer = (POI_THEMES[themeKey] ?? POI_THEMES.poiDark).container
  return (
    <PoiContainer>
      <Story />
    </PoiContainer>
  )
}
