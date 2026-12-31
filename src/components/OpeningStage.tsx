import { useCallback, useEffect, useRef, useState } from 'react';
import { images } from '../data/images';
import type { Prize } from '../data/prizes';
import type { RevealEffect } from '../types';
import { PrizeStage } from './PrizeStage';
import { RevealFrame } from './RevealFrame';

/**
 * 演出の段階。
 * - shaking: シルエットを表示する
 * - rare: 10連のレア演出。シルエットが光る
 * - revealing: 同じ位置で結果の画像と名前に切り替える
 */
export type OpeningPhase = 'shaking' | 'rare' | 'revealing';

export interface OpeningTiming {
  shakingMs: number;
  rareMs: number;
  revealMs: number;
}

/** 演出の秒数（仮）。レビューの指摘で調整する */
export const DEFAULT_OPENING_TIMING: OpeningTiming = {
  shakingMs: 1800,
  rareMs: 1800,
  revealMs: 1200,
};

export interface OpeningStageProps {
  prize: Prize;
  /** 10連の進捗。1連では省く */
  progress?: { current: number; total: number };
  /** 1連の切り替え効果。省略時は10連用の標準の切り替え */
  revealEffect?: RevealEffect;
  /** 10連のレア演出対象かどうか */
  rare?: boolean;
  timing?: Partial<OpeningTiming>;
  /** Storybookの確認用。指定した段階で止め、その段階から表示する */
  holdPhase?: OpeningPhase;
  /** 演出の完了、または画像のクリック・タップで1回だけ呼ぶ */
  onComplete: () => void;
}

export const OPENING_HINT = '画像を押すと、この回の結果を表示';

/** 開封演出。シルエットから同じ位置で結果に切り替える */
export function OpeningStage({
  prize,
  progress,
  revealEffect,
  rare = false,
  timing,
  holdPhase,
  onComplete,
}: OpeningStageProps) {
  const t = { ...DEFAULT_OPENING_TIMING, ...timing };
  const [phase, setPhase] = useState<OpeningPhase>(() =>
    holdPhase === 'rare' && !rare ? 'shaking' : (holdPhase ?? 'shaking'),
  );
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // 完了通知と画像の操作は同じ処理に渡し、最初の1回だけ受理する
  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    if (holdPhase === phase) return undefined;
    if (phase === 'revealing') {
      const id = window.setTimeout(finish, t.revealMs);
      return () => window.clearTimeout(id);
    }
    const next: OpeningPhase = phase === 'shaking' && rare ? 'rare' : 'revealing';
    const ms = phase === 'shaking' ? t.shakingMs : t.rareMs;
    const id = window.setTimeout(() => {
      if (!doneRef.current) setPhase(next);
    }, ms);
    return () => window.clearTimeout(id);
  }, [phase, rare, holdPhase, finish, t.shakingMs, t.rareMs, t.revealMs]);

  const revealed = phase === 'revealing';

  const visual = (
    <button
      type="button"
      className={`opening opening--${phase}`}
      onClick={finish}
      aria-label={OPENING_HINT}
      data-phase={phase}
    >
      {revealed ? (
        <RevealFrame effect={revealEffect ?? 'plain'} durationMs={t.revealMs}>
          <img className="stage-img" src={prize.image} alt={prize.name} />
        </RevealFrame>
      ) : (
        <span className="opening__silhouette-wrap">
          {phase === 'rare' && <span className="fx-rare" aria-hidden="true" />}
          <img
            className="stage-img opening__silhouette"
            src={images.silhouette}
            alt="羊のシルエット"
          />
        </span>
      )}
    </button>
  );

  return (
    <PrizeStage
      progress={progress}
      visual={visual}
      name={revealed ? prize.name : undefined}
      footer={<p className="opening-hint">{OPENING_HINT}</p>}
    />
  );
}
