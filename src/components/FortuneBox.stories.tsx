import type { Meta, StoryObj } from '@storybook/react-vite';
import { FortuneBox } from './FortuneBox';

const meta = {
  title: 'Parts/おみくじ箱',
  component: FortuneBox,
  decorators: [
    (Story) => (
      <div className="sb-frame">
        <div style={{ width: 'min(90vw, 320px)', display: 'grid', placeItems: 'center' }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof FortuneBox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Large: Story = {
  name: 'タイトル用（大）',
  args: { size: 'large' },
};

export const SmallWithOrder: Story = {
  name: '10箱用（番号つき）',
  args: { size: 'small', order: 3 },
};
