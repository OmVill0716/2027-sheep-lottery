import type { ReactNode } from 'react';
import { ProgressLabel } from './ProgressLabel';

export interface PrizeStageProps {
  /** 10連の進捗。1連では省く */
  progress?: { current: number; total: number };
  /** 画像の位置に置く要素（シルエットまたは結果画像） */
  visual: ReactNode;
  /** 画像の下の名前。演出中は未確定のため空にする */
  name?: string;
  /** 名前の下に置く要素（ボタンや操作の案内） */
  footer: ReactNode;
}

/**
 * 開封演出と個別結果で共通の配置。
 * 演出から結果へ切り替えても画像の位置が変わらないよう、同じ構造を使う。
 */
export function PrizeStage({ progress, visual, name, footer }: PrizeStageProps) {
  return (
    <section className="prize-stage">
      <div className="prize-stage__progress">
        {progress ? <ProgressLabel current={progress.current} total={progress.total} /> : null}
      </div>
      <div className="prize-stage__visual">{visual}</div>
      <p className={`prize-stage__name${name ? '' : ' is-empty'}`} aria-live="polite">
        {name ?? ' '}
      </p>
      <div className="prize-stage__footer">{footer}</div>
    </section>
  );
}
