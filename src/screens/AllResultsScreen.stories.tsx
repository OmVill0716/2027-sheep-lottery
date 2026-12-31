import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SAMPLE_TEN_RESULTS } from '../stories/fixtures';
import { AllResultsScreen } from './AllResultsScreen';

const meta = {
  title: 'Screens/5 全結果一覧',
  component: AllResultsScreen,
  args: {
    results: SAMPLE_TEN_RESULTS,
    onShowOdds: fn(),
  },
  argTypes: {
    results: { control: false },
  },
} satisfies Meta<typeof AllResultsScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  name: '10件（重複を含む抽選順）',
};

export const Smartphone: Story = {
  name: 'スマホ幅',
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};
