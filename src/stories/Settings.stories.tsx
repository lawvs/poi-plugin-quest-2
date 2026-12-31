import type { Meta, StoryObj } from '@storybook/react-vite'
import { Settings } from '../Settings'

const meta: Meta<typeof Settings> = {
  title: 'Settings',
  component: Settings,
  argTypes: {},
}

export default meta

type Story = StoryObj<typeof Settings>

export const Main: Story = {}
