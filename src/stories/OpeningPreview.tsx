/**
 * Storybook専用。開封演出の終了後に個別結果へ切り替わる様子を、固定データで確認する。
 */
import { useState } from 'react';
import type { OpeningScreenProps } from '../screens/OpeningScreen';
import { OpeningScreen } from '../screens/OpeningScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { TEN_DRAW_COUNT } from '../types';

export interface OpeningPreviewProps extends OpeningScreenProps {
  /** 演出後の結果画面で使うモード */
  mode: 'single' | 'ten';
}

export function OpeningPreview({ mode, onComplete, ...openingProps }: OpeningPreviewProps) {
  const [run, setRun] = useState(0);
  const [done, setDone] = useState(false);
  const [skipEnabled, setSkipEnabled] = useState(false);
  const noop = () => {};

  const replay = () => {
    setDone(false);
    setRun((n) => n + 1);
  };

  return (
    <div className="sb-preview">
      {done ? (
        mode === 'single' ? (
          <ResultScreen
            mode="single"
            prize={openingProps.prize}
            skipEnabled={skipEnabled}
            onToggleSkip={() => setSkipEnabled((v) => !v)}
            onShowOdds={noop}
          />
        ) : (
          <ResultScreen
            mode="ten"
            position={openingProps.progress?.current ?? 1}
            prize={openingProps.prize}
            skipEnabled={skipEnabled}
            onToggleSkip={() => setSkipEnabled((v) => !v)}
            onNext={noop}
            onOpenAll={noop}
            onShowAll={noop}
          />
        )
      ) : (
        <OpeningScreen
          key={run}
          {...openingProps}
          progress={mode === 'ten' ? (openingProps.progress ?? { current: 1, total: TEN_DRAW_COUNT }) : undefined}
          onComplete={() => {
            onComplete();
            setDone(true);
          }}
        />
      )}
      <button type="button" className="sb-replay" onClick={replay}>
        ↺ 演出をもう一度（確認用）
      </button>
    </div>
  );
}
