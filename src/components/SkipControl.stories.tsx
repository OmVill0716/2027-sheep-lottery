import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { SkipControl } from './SkipControl';

interface SkipControlDemoProps {
  /** 表示の種類 */
  display: 'toggle' | 'playing';
  skipEnabled: boolean;
  onToggle: () => void;
}

/** Storybookのcontrolで扱いやすいよう、引数を平らにした確認用の包み */
function SkipControlDemo({ display, skipEnabled, onToggle }: SkipControlDemoProps) {
  return (
    <div className="sb-frame">
      {display === 'playing' ? (
        <SkipControl kind="playing" />
      ) : (
        <SkipControl kind="toggle" skipEnabled={skipEnabled} onToggle={onToggle} />
      )}
    </div>
  );
}

const meta = {
  title: 'Parts/演出スキップ・ステータス',
  component: SkipControlDemo,
  args: { display: 'toggle', skipEnabled: false, onToggle: fn() },
  argTypes: {
    display: { control: 'inline-radio', options: ['toggle', 'playing'] },
  },
} satisfies Meta<typeof SkipControlDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SkipOff: Story = {
  name: '演出スキップ OFF',
};

export const SkipOn: Story = {
  name: '演出スキップ ON',
  args: { skipEnabled: true },
};

export const Playing: Story = {
  name: '演出中のステータス',
  args: { display: 'playing' },
};

function ToggleDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="sb-frame">
      <SkipControl kind="toggle" skipEnabled={on} onToggle={() => setOn((v) => !v)} />
    </div>
  );
}

export const Toggleable: Story = {
  name: '押して切り替え（確認用）',
  render: () => <ToggleDemo />,
};
