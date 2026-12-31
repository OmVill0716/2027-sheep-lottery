import type { Meta, StoryObj } from '@storybook/react-vite';
import { ODDS_FINAL_ENTRY, PRIZE_BY_ID } from '../data/prizes';
import { OddsItem } from './OddsItem';

const meta = {
  title: 'Parts/提供割合の項目',
  component: OddsItem,
  decorators: [
    (Story) => (
      <div className="sb-frame">
        <div style={{ width: 'min(90vw, 420px)' }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof OddsItem>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Normal: Story = {
  name: '通常の項目',
  args: {
    name: PRIZE_BY_ID.goat.name,
    image: PRIZE_BY_ID.goat.image,
    imageAlt: PRIZE_BY_ID.goat.name,
    rateLabel: `${PRIZE_BY_ID.goat.rate}%`,
  },
};

export const FinalEntry: Story = {
  name: '最後の項目',
  args: {
    name: ODDS_FINAL_ENTRY.name,
    image: ODDS_FINAL_ENTRY.image,
    imageAlt: ODDS_FINAL_ENTRY.imageAlt,
    rateLabel: ODDS_FINAL_ENTRY.label,
    highlight: true,
  },
};
