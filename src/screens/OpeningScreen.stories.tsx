import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DEFAULT_OPENING_TIMING } from '../components/OpeningStage';
import { PRIZE_BY_ID } from '../data/prizes';
import { OpeningPreview } from '../stories/OpeningPreview';
import { SAMPLE_RARE_POSITION, SAMPLE_SINGLE_RESULT, SAMPLE_TEN_RESULTS } from '../stories/fixtures';
import { TEN_DRAW_COUNT } from '../types';

/**
 * 演出の再生後、または画像のクリック・タップで個別結果へ切り替わる。
 * 左下の「演出をもう一度」で最初から再生できる（Storybook内の確認用操作）。
 */
const meta = {
  title: 'Screens/3 開封演出',
  component: OpeningPreview,
  args: {
    mode: 'single',
    prize: SAMPLE_SINGLE_RESULT,
    timing: DEFAULT_OPENING_TIMING,
    onComplete: fn(),
  },
  argTypes: {
    revealEffect: { control: 'inline-radio', options: ['glow', 'sparkle', 'sweep'] },
    holdPhase: { control: 'inline-radio', options: ['shaking', 'rare', 'revealing'] },
  },
} satisfies Meta<typeof OpeningPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

const tenPosition = (current: number) => ({ current, total: TEN_DRAW_COUNT });

export const SingleGlow: Story = {
  name: '1連 効果A: 金色の光',
  args: { mode: 'single', revealEffect: 'glow' },
};

export const SingleSparkle: Story = {
  name: '1連 効果B: 光の粒',
  args: { mode: 'single', revealEffect: 'sparkle' },
};

export const SingleSweep: Story = {
  name: '1連 効果C: 斜めの光',
  args: { mode: 'single', revealEffect: 'sweep' },
};

export const TenNormal: Story = {
  name: '10連 通常演出（3 / 10）',
  args: { mode: 'ten', prize: SAMPLE_TEN_RESULTS[2], progress: tenPosition(3) },
};

export const TenRare: Story = {
  name: '10連 レア演出（5 / 10）',
  args: {
    mode: 'ten',
    prize: SAMPLE_TEN_RESULTS[SAMPLE_RARE_POSITION - 1],
    progress: tenPosition(SAMPLE_RARE_POSITION),
    rare: true,
  },
};

export const HoldSilhouette: Story = {
  name: '静止: シルエット表示中',
  args: { mode: 'ten', prize: PRIZE_BY_ID.goat, progress: tenPosition(3), holdPhase: 'shaking' },
};

export const HoldRare: Story = {
  name: '静止: レア演出でシルエットが光る',
  args: {
    mode: 'ten',
    prize: SAMPLE_TEN_RESULTS[SAMPLE_RARE_POSITION - 1],
    progress: tenPosition(SAMPLE_RARE_POSITION),
    rare: true,
    holdPhase: 'rare',
  },
};

export const SingleSmartphone: Story = {
  name: 'スマホ幅 1連',
  args: { mode: 'single', revealEffect: 'sparkle' },
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};

export const TenRareSmartphone: Story = {
  name: 'スマホ幅 10連レア',
  args: {
    mode: 'ten',
    prize: SAMPLE_TEN_RESULTS[SAMPLE_RARE_POSITION - 1],
    progress: tenPosition(SAMPLE_RARE_POSITION),
    rare: true,
  },
  globals: { viewport: { value: 'smartphone', isRotated: false } },
};
