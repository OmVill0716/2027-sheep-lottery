import type { Meta, StoryObj } from '@storybook/react-vite';
import { PRIZE_BY_ID, PRIZES } from '../data/prizes';
import { PrizeCard } from './PrizeCard';

const meta = {
  title: 'Parts/結果カード',
  component: PrizeCard,
  decorators: [
    (Story) => (
      <div className="sb-frame">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PrizeCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  name: '1件',
  args: { prize: PRIZE_BY_ID.goat, order: 1 },
  decorators: [
    (Story) => (
      <div style={{ width: 160 }}>
        <Story />
      </div>
    ),
  ],
};

export const AllKinds: Story = {
  name: '全7種類',
  args: { prize: PRIZE_BY_ID.goat },
  render: () => (
    <ol className="grid-ten">
      {PRIZES.map((prize, i) => (
        <li key={prize.id} className="grid-ten__cell">
          <PrizeCard prize={prize} order={i + 1} />
        </li>
      ))}
    </ol>
  ),
};
