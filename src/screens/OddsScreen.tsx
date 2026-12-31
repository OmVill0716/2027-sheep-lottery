import { Button, ButtonRow } from '../components/Button';
import { OddsItem } from '../components/OddsItem';
import { ScreenLayout } from '../components/ScreenLayout';
import { ODDS_FINAL_ENTRY, PRIZES, TOTAL_RATE } from '../data/prizes';

export interface OddsScreenProps {
  onBackToTitle: () => void;
}

/** 6. 提供割合。名前・画像・割合を縦に並べた項目を1列に積む */
export function OddsScreen({ onBackToTitle }: OddsScreenProps) {
  return (
    <ScreenLayout name="odds" corner={{ kind: 'hidden' }}>
      <h1 className="screen-heading">提供割合</h1>
      <ol className="odds-list">
        {PRIZES.map((prize) => (
          <li key={prize.id}>
            <OddsItem name={prize.name} image={prize.image} imageAlt={prize.name} rateLabel={`${prize.rate}%`} />
          </li>
        ))}
        <li>
          <OddsItem
            name={ODDS_FINAL_ENTRY.name}
            image={ODDS_FINAL_ENTRY.image}
            imageAlt={ODDS_FINAL_ENTRY.imageAlt}
            rateLabel={ODDS_FINAL_ENTRY.label}
            highlight
          />
        </li>
      </ol>
      <p className="odds-total">合計 {TOTAL_RATE}%</p>
      <p className="odds-greeting">本年もよろしくお願いいたします。</p>
      <ButtonRow>
        <Button onClick={onBackToTitle}>最初に戻る</Button>
      </ButtonRow>
    </ScreenLayout>
  );
}
