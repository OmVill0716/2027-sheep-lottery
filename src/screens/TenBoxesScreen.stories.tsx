import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TenBoxesScreen } from './TenBoxesScreen';

const meta = {
  title: 'Screens/2 10箱',
  component: TenBoxesScreen,
  args: {
    skipEnabled: false,
    onToggleSkip: fn(),
    onOpen: fn(),
    onOpenAll: fn(),
  },
} satisfies Meta<typeof TenBoxesScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SkipOff: Story = {
  name: '演出スキップ OFF',
};

export const SkipOn: Story = {
  name: '演出スキップ ON',
  args: { skipEnabled: true },
};

export const Smartphone: Story = {
  name: 'スマホ幅',
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};
