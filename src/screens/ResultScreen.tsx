import { Button, ButtonRow } from '../components/Button';
import { PrizeStage } from '../components/PrizeStage';
import { ScreenLayout } from '../components/ScreenLayout';
import type { Prize } from '../data/prizes';
import { TEN_DRAW_COUNT } from '../types';

interface ResultScreenCommonProps {
  prize: Prize;
  skipEnabled: boolean;
  onToggleSkip: () => void;
}

export interface SingleResultScreenProps extends ResultScreenCommonProps {
  mode: 'single';
  onShowOdds: () => void;
}

export interface TenResultScreenProps extends ResultScreenCommonProps {
  mode: 'ten';
  /** 抽選順の位置（1〜10） */
  position: number;
  onNext: () => void;
  onOpenAll: () => void;
  onShowAll: () => void;
}

export type ResultScreenProps = SingleResultScreenProps | TenResultScreenProps;

function ResultButtons(props: ResultScreenProps) {
  if (props.mode === 'single') {
    return (
      <ButtonRow>
        <Button onClick={props.onShowOdds}>提供割合を見る</Button>
      </ButtonRow>
    );
  }
  if (props.position >= TEN_DRAW_COUNT) {
    return (
      <ButtonRow>
        <Button onClick={props.onShowAll}>結果一覧へ</Button>
      </ButtonRow>
    );
  }
  return (
    <ButtonRow>
      <Button onClick={props.onNext}>次へ</Button>
      <Button variant="secondary" onClick={props.onOpenAll}>
        一斉開封する
      </Button>
    </ButtonRow>
  );
}

/** 4. 個別結果。表示中の結果に応じて下のボタンを切り替える */
export function ResultScreen(props: ResultScreenProps) {
  const { prize, skipEnabled, onToggleSkip } = props;
  return (
    <ScreenLayout name="result" corner={{ kind: 'toggle', skipEnabled, onToggle: onToggleSkip }}>
      <PrizeStage
        progress={props.mode === 'ten' ? { current: props.position, total: TEN_DRAW_COUNT } : undefined}
        visual={<img className="stage-img" src={prize.image} alt={prize.name} />}
        name={prize.name}
        footer={<ResultButtons {...props} />}
      />
    </ScreenLayout>
  );
}
