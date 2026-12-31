import type { ReactNode } from 'react';
import { SkipControl, type SkipControlState } from './SkipControl';

export interface ScreenLayoutProps {
  corner: SkipControlState;
  children: ReactNode;
  /** 画面種別。CSSの調整用 */
  name: string;
}

/** 6画面の共通枠。右上に演出スキップの設定またはステータスを置く */
export function ScreenLayout({ corner, children, name }: ScreenLayoutProps) {
  return (
    <div className={`screen screen--${name}`}>
      <header className="screen__corner">
        <SkipControl {...corner} />
      </header>
      <main className="screen__body">{children}</main>
    </div>
  );
}
