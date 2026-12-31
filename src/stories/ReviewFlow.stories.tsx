/**
 * Storybook専用の通し確認。
 * 固定サンプルの結果で6画面を行き来できるようにする、レビュー用のプレビュー。
 * 乱数による抽選とアプリ本体のプレイ進行は src/game と src/App.tsx にあり、
 * ここでの遷移はStorybook内に閉じる。
 */
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { OpeningTiming } from '../components/OpeningStage';
import { DEFAULT_OPENING_TIMING } from '../components/OpeningStage';
import { AllResultsScreen } from '../screens/AllResultsScreen';
import { OddsScreen } from '../screens/OddsScreen';
import { OpeningScreen } from '../screens/OpeningScreen';
import { ResultScreen } from '../screens/ResultScreen';
import { TenBoxesScreen } from '../screens/TenBoxesScreen';
import { TitleScreen } from '../screens/TitleScreen';
import { TEN_DRAW_COUNT, type RevealEffect } from '../types';
import {
  QUICK_TIMING,
  SAMPLE_RARE_POSITION,
  SAMPLE_SINGLE_EFFECT,
  SAMPLE_SINGLE_RESULT,
  SAMPLE_TEN_RESULTS,
} from './fixtures';

type View =
  | { name: 'title' }
  | { name: 'ten-boxes' }
  | { name: 'opening'; mode: 'single' | 'ten'; position: number }
  | { name: 'result'; mode: 'single' | 'ten'; position: number }
  | { name: 'all-results' }
  | { name: 'odds' };

const VIEW_LABELS: Record<View['name'], string> = {
  title: '1 タイトル',
  'ten-boxes': '2 10箱',
  opening: '3 開封演出',
  result: '4 個別結果',
  'all-results': '5 全結果一覧',
  odds: '6 提供割合',
};

interface ReviewFlowProps {
  /** 1連の切り替え効果（固定） */
  singleEffect: RevealEffect;
  /** 10連でレア演出を加える位置（固定） */
  rarePosition: number;
  /** 演出スキップの初期値 */
  initialSkip: boolean;
  timing: OpeningTiming;
}

function ReviewFlow({ singleEffect, rarePosition, initialSkip, timing }: ReviewFlowProps) {
  const [view, setView] = useState<View>({ name: 'title' });
  const [skipEnabled, setSkipEnabled] = useState(initialSkip);
  // 演出画面を毎回作り直すための番号
  const [playKey, setPlayKey] = useState(0);

  const toggleSkip = () => setSkipEnabled((v) => !v);

  const goIndividual = (mode: 'single' | 'ten', position: number) => {
    setPlayKey((k) => k + 1);
    setView(skipEnabled ? { name: 'result', mode, position } : { name: 'opening', mode, position });
  };

  const render = () => {
    switch (view.name) {
      case 'title':
        return (
          <TitleScreen
            skipEnabled={skipEnabled}
            onToggleSkip={toggleSkip}
            onDrawSingle={() => goIndividual('single', 1)}
            onDrawTen={() => setView({ name: 'ten-boxes' })}
          />
        );
      case 'ten-boxes':
        return (
          <TenBoxesScreen
            skipEnabled={skipEnabled}
            onToggleSkip={toggleSkip}
            onOpen={() => goIndividual('ten', 1)}
            onOpenAll={() => setView({ name: 'all-results' })}
          />
        );
      case 'opening': {
        const { mode, position } = view;
        const isTen = mode === 'ten';
        return (
          <OpeningScreen
            key={playKey}
            prize={isTen ? SAMPLE_TEN_RESULTS[position - 1] : SAMPLE_SINGLE_RESULT}
            progress={isTen ? { current: position, total: TEN_DRAW_COUNT } : undefined}
            revealEffect={isTen ? undefined : singleEffect}
            rare={isTen && position === rarePosition}
            timing={timing}
            onComplete={() => setView({ name: 'result', mode, position })}
          />
        );
      }
      case 'result':
        if (view.mode === 'single') {
          return (
            <ResultScreen
              mode="single"
              prize={SAMPLE_SINGLE_RESULT}
              skipEnabled={skipEnabled}
              onToggleSkip={toggleSkip}
              onShowOdds={() => setView({ name: 'odds' })}
            />
          );
        }
        return (
          <ResultScreen
            mode="ten"
            position={view.position}
            prize={SAMPLE_TEN_RESULTS[view.position - 1]}
            skipEnabled={skipEnabled}
            onToggleSkip={toggleSkip}
            onNext={() => goIndividual('ten', view.position + 1)}
            onOpenAll={() => setView({ name: 'all-results' })}
            onShowAll={() => setView({ name: 'all-results' })}
          />
        );
      case 'all-results':
        return (
          <AllResultsScreen results={SAMPLE_TEN_RESULTS} onShowOdds={() => setView({ name: 'odds' })} />
        );
      case 'odds':
        return <OddsScreen onBackToTitle={() => setView({ name: 'title' })} />;
    }
  };

  const positionLabel =
    (view.name === 'opening' || view.name === 'result') && view.mode === 'ten'
      ? ` ${view.position} / ${TEN_DRAW_COUNT}`
      : '';

  return (
    <>
      {render()}
      <div className="sb-flow-bar" aria-label="Storybookの確認用操作">
        <span className="sb-flow-bar__state">
          確認用: {VIEW_LABELS[view.name]}
          {positionLabel}
        </span>
        <button type="button" onClick={() => setView({ name: 'title' })}>
          タイトルへ戻す
        </button>
      </div>
    </>
  );
}

const meta = {
  title: 'Review/通し確認（固定サンプル）',
  component: ReviewFlow,
  args: {
    singleEffect: SAMPLE_SINGLE_EFFECT,
    rarePosition: SAMPLE_RARE_POSITION,
    initialSkip: false,
    timing: DEFAULT_OPENING_TIMING,
  },
  argTypes: {
    singleEffect: { control: 'inline-radio', options: ['glow', 'sparkle', 'sweep'] },
    rarePosition: { control: { type: 'range', min: 1, max: 10, step: 1 } },
  },
} satisfies Meta<typeof ReviewFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Flow: Story = {
  name: '6画面の通し確認',
};

export const FlowQuick: Story = {
  name: '6画面の通し確認（演出を短く）',
  args: { timing: QUICK_TIMING },
};

export const FlowSkipOn: Story = {
  name: '6画面の通し確認（演出スキップ ON から開始）',
  args: { initialSkip: true },
};
