import { useReducer } from 'react';
import type { OpeningTiming } from './components/OpeningStage';
import { createPlayDraw, type DrawMode, type Random } from './game/draw';
import { initialPlayState, playReducer } from './game/playState';
import { AllResultsScreen } from './screens/AllResultsScreen';
import { OddsScreen } from './screens/OddsScreen';
import { OpeningScreen } from './screens/OpeningScreen';
import { ResultScreen } from './screens/ResultScreen';
import { TenBoxesScreen } from './screens/TenBoxesScreen';
import { TitleScreen } from './screens/TitleScreen';
import { TEN_DRAW_COUNT } from './types';

export interface AppProps {
  /** 抽選に使う乱数。省略時は Math.random */
  random?: Random;
  /** 演出の秒数。省略時は標準の秒数 */
  timing?: Partial<OpeningTiming>;
}

/**
 * アプリ本体。進行状態をここで一か所に持ち、Stage 3の6画面に渡す。
 * 演出スキップの設定はメモリ上にだけ保持するため、再読み込みで初期状態に戻る。
 */
export function App({ random = Math.random, timing }: AppProps) {
  const [state, dispatch] = useReducer(playReducer, initialPlayState);
  const { screen, play, skipEnabled } = state;
  const toggleSkip = () => dispatch({ type: 'toggleSkip' });
  // 1連・10連を選んだ時点で結果と演出を確定する
  const start = (mode: DrawMode) => dispatch({ type: 'start', draw: createPlayDraw(mode, random) });
  const showOdds = () => dispatch({ type: 'showOdds' });
  const openAll = () => dispatch({ type: 'openAll' });

  if (screen.name === 'title' || play === null) {
    return (
      <TitleScreen
        skipEnabled={skipEnabled}
        onToggleSkip={toggleSkip}
        onDrawSingle={() => start('single')}
        onDrawTen={() => start('ten')}
      />
    );
  }

  switch (screen.name) {
    case 'ten-boxes':
      return (
        <TenBoxesScreen
          skipEnabled={skipEnabled}
          onToggleSkip={toggleSkip}
          onOpen={() => dispatch({ type: 'open' })}
          onOpenAll={openAll}
        />
      );

    case 'opening': {
      const { position } = screen;
      const playId = play.id;
      const isTen = play.mode === 'ten';
      return (
        <OpeningScreen
          // 演出ごとに作り直し、前の演出の待機処理を残さない
          key={`${playId}-${position}`}
          prize={play.results[position - 1]}
          progress={isTen ? { current: position, total: TEN_DRAW_COUNT } : undefined}
          revealEffect={play.mode === 'single' ? play.revealEffect : undefined}
          rare={play.mode === 'ten' && play.rarePosition === position}
          timing={timing}
          onComplete={() => dispatch({ type: 'finishOpening', playId, position })}
        />
      );
    }

    case 'result': {
      const prize = play.results[screen.position - 1];
      if (play.mode === 'single') {
        return (
          <ResultScreen
            mode="single"
            prize={prize}
            skipEnabled={skipEnabled}
            onToggleSkip={toggleSkip}
            onShowOdds={showOdds}
          />
        );
      }
      return (
        <ResultScreen
          mode="ten"
          position={screen.position}
          prize={prize}
          skipEnabled={skipEnabled}
          onToggleSkip={toggleSkip}
          onNext={() => dispatch({ type: 'next' })}
          onOpenAll={openAll}
          onShowAll={() => dispatch({ type: 'showAll' })}
        />
      );
    }

    case 'all-results':
      // 個別表示と同じ結果配列を読む
      return <AllResultsScreen results={play.results} onShowOdds={showOdds} />;

    case 'odds':
      return <OddsScreen onBackToTitle={() => dispatch({ type: 'backToTitle' })} />;
  }
}
