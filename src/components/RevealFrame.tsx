import type { CSSProperties, ReactNode } from 'react';
import type { RevealEffect } from '../types';

/** 1連の3種類の効果と、10連で使う標準の切り替え */
export type RevealFrameEffect = RevealEffect | 'plain';

export interface RevealFrameProps {
  effect: RevealFrameEffect;
  children: ReactNode;
  /** 効果の長さ（ミリ秒） */
  durationMs?: number;
}

const SPARKLE_COUNT = 14;

/** 光の粒の飛び先。左右に半数ずつ散らす。乱数は使わず固定値にする */
const sparkles = Array.from({ length: SPARKLE_COUNT }, (_, i) => {
  const side = i % 2 === 0 ? -1 : 1;
  const step = Math.floor(i / 2);
  return {
    dx: side * (70 + ((step * 37) % 90)),
    dy: -60 + ((step * 53) % 120),
    delay: (step * 45) % 240,
    size: 6 + ((step * 7) % 8),
  };
});

/** 結果画像に切り替わるときの効果をかぶせる枠 */
export function RevealFrame({ effect, children, durationMs = 1100 }: RevealFrameProps) {
  const style = { '--reveal-ms': `${durationMs}ms` } as CSSProperties;
  return (
    <div className={`reveal reveal--${effect}`} style={style}>
      {effect === 'glow' && <span className="fx-glow" aria-hidden="true" />}
      <div className="reveal__content">{children}</div>
      {effect === 'sparkle' && (
        <span className="fx-sparkles" aria-hidden="true">
          {sparkles.map((s, i) => (
            <span
              key={i}
              className="fx-sparkle"
              style={
                {
                  '--dx': `${s.dx}`,
                  '--dy': `${s.dy}`,
                  '--delay': `${s.delay}ms`,
                  '--size': `${s.size}px`,
                } as CSSProperties
              }
            />
          ))}
        </span>
      )}
      {effect === 'sweep' && <span className="fx-sweep" aria-hidden="true" />}
    </div>
  );
}
