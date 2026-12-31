import { Button, ButtonRow } from '../components/Button';
import { PrizeCard } from '../components/PrizeCard';
import { ScreenLayout } from '../components/ScreenLayout';
import type { Prize } from '../data/prizes';

export interface AllResultsScreenProps {
  /** 抽選順の結果。重複もそのまま1件ずつ表示する */
  results: readonly Prize[];
  onShowOdds: () => void;
}

/** 5. 全結果一覧。演出スキップの設定は表示しない */
export function AllResultsScreen({ results, onShowOdds }: AllResultsScreenProps) {
  return (
    <ScreenLayout name="all-results" corner={{ kind: 'hidden' }}>
      <h1 className="screen-heading">10連の結果</h1>
      <ol className="grid-ten" aria-label="抽選順の結果">
        {results.map((prize, i) => (
          <li key={i} className="grid-ten__cell">
            <PrizeCard prize={prize} order={i + 1} />
          </li>
        ))}
      </ol>
      <ButtonRow>
        <Button onClick={onShowOdds}>提供割合を見る</Button>
      </ButtonRow>
    </ScreenLayout>
  );
}
