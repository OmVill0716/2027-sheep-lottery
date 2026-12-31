import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button, ButtonRow } from './Button';

const meta = {
  title: 'Parts/ボタン',
  component: Button,
  args: { onClick: fn(), children: '開封する' },
  decorators: [
    (Story) => (
      <div className="sb-frame">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  name: '主ボタン',
  args: { variant: 'primary', children: '開封する' },
};

export const Secondary: Story = {
  name: '副ボタン',
  args: { variant: 'secondary', children: '一斉開封する' },
};

export const Pair: Story = {
  name: '2つ並び',
  render: (args) => (
    <ButtonRow>
      <Button onClick={args.onClick}>次へ</Button>
      <Button variant="secondary" onClick={args.onClick}>
        一斉開封する
      </Button>
    </ButtonRow>
  ),
};
