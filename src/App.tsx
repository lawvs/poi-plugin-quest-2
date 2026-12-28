import { Classes, OverlaysProvider, Text } from '@blueprintjs/core'
import React, { StrictMode } from 'react'
import styled from 'styled-components'

import { Toolbar, useFilterQuest } from './Toolbar'
import { QuestList } from './components/QuestList'
import { usePluginTranslation } from './poi/hooks'
import { StoreProvider } from './store'

const Container = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  height: 100%;
  position: relative;
  overflow: hidden;
  user-select: text;

  & > * + * {
    margin-top: 8px;
  }
`

const CountText = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  white-space: nowrap;
  margin: 0 8px;
`

const Main: React.FC = () => {
  const { t } = usePluginTranslation()
  const { quests, presets } = useFilterQuest()
  const summary = presets?.active?.summary

  return (
    <>
      <Toolbar presets={presets} />
      <CountText>
        {summary && (
          <Text className={Classes.TEXT_MUTED} ellipsize title={summary}>
            {summary}
          </Text>
        )}
        {t('TotalQuests', { number: quests.length })}
      </CountText>
      <QuestList key={presets?.active?.preset.id} quests={quests} />
    </>
  )
}

export const App = () => (
  <StrictMode>
    <StoreProvider>
      <OverlaysProvider>
        <Container>
          <Main></Main>
        </Container>
      </OverlaysProvider>
    </StoreProvider>
  </StrictMode>
)
