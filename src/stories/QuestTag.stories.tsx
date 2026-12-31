import type { Meta, StoryObj } from '@storybook/react-vite'
import React from 'react'
import styled from 'styled-components'
import { QuestTag } from '../components/QuestTag'

const Spacing = styled.div`
  * + * {
    margin-top: 8px;
  }
`

type QuestTagListArgs = { list: Parameters<typeof QuestTag>[0][] }

const meta: Meta<QuestTagListArgs> = {
  title: 'QuestTag',
  component: QuestTag as unknown as React.ComponentType<QuestTagListArgs>,
  argTypes: {},
  render: (args) => (
    <Spacing>
      {args.list.map((tag) => (
        <QuestTag key={tag.code} {...tag} />
      ))}
    </Spacing>
  ),
}

export default meta

type Story = StoryObj<QuestTagListArgs>

export const Main: Story = {
  args: {
    list: [
      {
        code: 'A1',
      },
      {
        code: 'A2',
      },
      {
        code: 'B1',
      },
      {
        code: 'B2',
      },
      {
        code: 'A0', // Unknown quest
      },
    ],
  },
}
