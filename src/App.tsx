import { useState } from 'react';
import { TitleScreen } from './screens/TitleScreen';

/**
 * Stage 3時点のアプリ本体。
 * 画面の確認はStorybookで行う。抽選とプレイ進行の接続はStage 4で実装するため、
 * ここではタイトル画面のみを表示し、抽選ボタンはまだ何もしない。
 */
export function App() {
  const [skipEnabled, setSkipEnabled] = useState(false);
  const notYetConnected = () => {};

  return (
    <TitleScreen
      skipEnabled={skipEnabled}
      onToggleSkip={() => setSkipEnabled((v) => !v)}
      onDrawSingle={notYetConnected}
      onDrawTen={notYetConnected}
    />
  );
}
