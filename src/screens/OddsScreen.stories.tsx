import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { OddsScreen } from './OddsScreen';

const meta = {
  title: 'Screens/6 提供割合',
  component: OddsScreen,
  args: {
    onBackToTitle: fn(),
  },
} satisfies Meta<typeof OddsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: '縦1列の一覧',
};

export const Smartphone: Story = {
  name: 'スマホ幅',
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};
