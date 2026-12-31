import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import type { Prize } from '../data/prizes';
import { SAMPLE_RARE_POSITION, SAMPLE_SINGLE_RESULT, SAMPLE_TEN_RESULTS } from '../stories/fixtures';
import { ResultScreen } from './ResultScreen';

interface ResultDemoProps {
  mode: 'single' | 'ten';
  /** 10連の位置（1〜10） */
  position: number;
  prize: Prize;
  skipEnabled: boolean;
  onToggleSkip: () => void;
  onShowOdds: () => void;
  onNext: () => void;
  onOpenAll: () => void;
  onShowAll: () => void;
}

/** Storybookのcontrolで扱いやすいよう、1連・10連の引数を平らにした確認用の包み */
function ResultDemo({ mode, position, onShowOdds, onNext, onOpenAll, onShowAll, ...common }: ResultDemoProps) {
  return mode === 'single' ? (
    <ResultScreen mode="single" onShowOdds={onShowOdds} {...common} />
  ) : (
    <ResultScreen
      mode="ten"
      position={position}
      onNext={onNext}
      onOpenAll={onOpenAll}
      onShowAll={onShowAll}
      {...common}
    />
  );
}

const meta = {
  title: 'Screens/4 個別結果',
  component: ResultDemo,
  args: {
    mode: 'ten',
    position: 1,
    prize: SAMPLE_SINGLE_RESULT,
    skipEnabled: false,
    onToggleSkip: fn(),
    onShowOdds: fn(),
    onNext: fn(),
    onOpenAll: fn(),
    onShowAll: fn(),
  },
  argTypes: {
    mode: { control: 'inline-radio', options: ['single', 'ten'] },
    position: { control: { type: 'range', min: 1, max: 10, step: 1 } },
    prize: { control: false },
  },
} satisfies Meta<typeof ResultDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  name: '1連の結果（提供割合を見る）',
  args: { mode: 'single', prize: SAMPLE_SINGLE_RESULT },
};

export const TenFirst: Story = {
  name: '10連 1件目（次へ・一斉開封する）',
  args: { mode: 'ten', position: 1, prize: SAMPLE_TEN_RESULTS[0] },
};

export const TenRarePosition: Story = {
  name: '10連 5件目（レア演出の後）',
  args: {
    mode: 'ten',
    position: SAMPLE_RARE_POSITION,
    prize: SAMPLE_TEN_RESULTS[SAMPLE_RARE_POSITION - 1],
  },
};

export const TenNinth: Story = {
  name: '10連 9件目（次へ・一斉開封する）',
  args: { mode: 'ten', position: 9, prize: SAMPLE_TEN_RESULTS[8] },
};

export const TenLast: Story = {
  name: '10連 10件目（結果一覧へ）',
  args: { mode: 'ten', position: 10, prize: SAMPLE_TEN_RESULTS[9] },
};

export const SkipOn: Story = {
  name: '演出スキップ ON の表示',
  args: { mode: 'ten', position: 3, prize: SAMPLE_TEN_RESULTS[2], skipEnabled: true },
};

export const Smartphone: Story = {
  name: 'スマホ幅 10連 3件目',
  args: { mode: 'ten', position: 3, prize: SAMPLE_TEN_RESULTS[2] },
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};
