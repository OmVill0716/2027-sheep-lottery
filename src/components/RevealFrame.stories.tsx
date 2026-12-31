import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { PRIZE_BY_ID } from '../data/prizes';
import { REVEAL_EFFECT_LABELS } from '../types';
import { RevealFrame, type RevealFrameEffect } from './RevealFrame';

function RevealDemo({ effect, durationMs }: { effect: RevealFrameEffect; durationMs: number }) {
  const [run, setRun] = useState(0);
  const prize = PRIZE_BY_ID.alpaca;
  return (
    <div className="sb-frame">
      <div>
        <p className="sb-frame__label">
          {effect === 'plain' ? '10連の標準の切り替え' : REVEAL_EFFECT_LABELS[effect]}
        </p>
        <div className="prize-stage__visual" key={run}>
          <RevealFrame effect={effect} durationMs={durationMs}>
            <img className="stage-img" src={prize.image} alt={prize.name} />
          </RevealFrame>
        </div>
      </div>
      <button type="button" className="sb-replay" onClick={() => setRun((n) => n + 1)}>
        ↺ もう一度（確認用）
      </button>
    </div>
  );
}

const meta = {
  title: 'Parts/結果への切り替え効果',
  component: RevealDemo,
  argTypes: {
    effect: { control: 'inline-radio', options: ['glow', 'sparkle', 'sweep', 'plain'] },
    durationMs: { control: { type: 'range', min: 300, max: 4000, step: 100 } },
  },
  args: { durationMs: 1200 },
} satisfies Meta<typeof RevealDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Glow: Story = {
  name: '1連 効果A: 金色の光がふわっと広がる',
  args: { effect: 'glow' },
};

export const Sparkle: Story = {
  name: '1連 効果B: 光の粒が左右に散る',
  args: { effect: 'sparkle' },
};

export const Sweep: Story = {
  name: '1連 効果C: 光が斜めにさっと走る',
  args: { effect: 'sweep' },
};

export const Plain: Story = {
  name: '10連の標準の切り替え',
  args: { effect: 'plain' },
};
