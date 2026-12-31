import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TitleScreen } from './TitleScreen';

const meta = {
  title: 'Screens/1 タイトル',
  component: TitleScreen,
  args: {
    skipEnabled: false,
    onToggleSkip: fn(),
    onDrawSingle: fn(),
    onDrawTen: fn(),
  },
} satisfies Meta<typeof TitleScreen>;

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
