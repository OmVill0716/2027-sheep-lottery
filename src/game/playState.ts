/**
 * プレイ進行の状態遷移。乱数を使わない純粋なreducerにまとめる。
 * 抽選は操作の前に createPlayDraw で行い、確定した結果を start 操作で渡す。
 */
import type { PlayDraw } from './draw';
import { TEN_DRAW_COUNT } from '../types';

/** 確定したプレイ。id は演出の完了通知を識別するために使う */
export type Play = PlayDraw & { id: number };

export type Screen =
  | { name: 'title' }
  | { name: 'ten-boxes' }
  /** position は抽選順の位置（1始まり）。1連では1 */
  | { name: 'opening'; position: number }
  | { name: 'result'; position: number }
  | { name: 'all-results' }
  | { name: 'odds' };

export interface PlayState {
  /** 演出スキップの設定。プレイ結果とは別に保持し、「最初に戻る」でも引き継ぐ */
  skipEnabled: boolean;
  /** 現在のプレイ。タイトルでは null */
  play: Play | null;
  screen: Screen;
  /** 次に開始するプレイの id */
  nextPlayId: number;
}

export type PlayAction =
  | { type: 'toggleSkip' }
  /** 「1連を引く」「10連を引く」。結果はこの時点で確定済み */
  | { type: 'start'; draw: PlayDraw }
  /** 10箱の「開封する」 */
  | { type: 'open' }
  /** 1〜9件目の「次へ」 */
  | { type: 'next' }
  /** 10箱・1〜9件目の「一斉開封する」 */
  | { type: 'openAll' }
  /** 10件目の「結果一覧へ」 */
  | { type: 'showAll' }
  /** 演出の完了、または画像のクリック・タップ。どの演出かを識別する */
  | { type: 'finishOpening'; playId: number; position: number }
  /** 「提供割合を見る」 */
  | { type: 'showOdds' }
  /** 「最初に戻る」 */
  | { type: 'backToTitle' };

export const initialPlayState: PlayState = {
  skipEnabled: false,
  play: null,
  screen: { name: 'title' },
  nextPlayId: 1,
};

/** 演出スキップの設定に応じて、個別の演出または結果へ進む */
function individual(skipEnabled: boolean, position: number): Screen {
  return skipEnabled ? { name: 'result', position } : { name: 'opening', position };
}

/** 設定を変更できる画面かどうか */
function canToggleSkip(screen: Screen): boolean {
  return screen.name === 'title' || screen.name === 'ten-boxes' || screen.name === 'result';
}

export function playReducer(state: PlayState, action: PlayAction): PlayState {
  const { screen, play } = state;

  switch (action.type) {
    case 'toggleSkip':
      if (!canToggleSkip(screen)) return state;
      return { ...state, skipEnabled: !state.skipEnabled };

    case 'start': {
      if (screen.name !== 'title') return state;
      const newPlay: Play = { ...action.draw, id: state.nextPlayId };
      return {
        ...state,
        play: newPlay,
        nextPlayId: state.nextPlayId + 1,
        screen: newPlay.mode === 'single' ? individual(state.skipEnabled, 1) : { name: 'ten-boxes' },
      };
    }

    case 'open':
      if (screen.name !== 'ten-boxes') return state;
      return { ...state, screen: individual(state.skipEnabled, 1) };

    case 'next':
      if (play?.mode !== 'ten' || screen.name !== 'result' || screen.position >= TEN_DRAW_COUNT) {
        return state;
      }
      return { ...state, screen: individual(state.skipEnabled, screen.position + 1) };

    case 'openAll': {
      if (play?.mode !== 'ten') return state;
      const fromBoxes = screen.name === 'ten-boxes';
      const fromResult = screen.name === 'result' && screen.position < TEN_DRAW_COUNT;
      if (!fromBoxes && !fromResult) return state;
      return { ...state, screen: { name: 'all-results' } };
    }

    case 'showAll':
      if (play?.mode !== 'ten' || screen.name !== 'result' || screen.position !== TEN_DRAW_COUNT) {
        return state;
      }
      return { ...state, screen: { name: 'all-results' } };

    case 'finishOpening':
      // 現在も同じ演出を再生中の場合だけ受理し、遅れて届いた通知は無視する
      if (
        screen.name !== 'opening' ||
        play === null ||
        play.id !== action.playId ||
        screen.position !== action.position
      ) {
        return state;
      }
      return { ...state, screen: { name: 'result', position: screen.position } };

    case 'showOdds': {
      const fromSingle = play?.mode === 'single' && screen.name === 'result';
      const fromAll = play?.mode === 'ten' && screen.name === 'all-results';
      if (!fromSingle && !fromAll) return state;
      return { ...state, screen: { name: 'odds' } };
    }

    case 'backToTitle':
      if (screen.name !== 'odds') return state;
      return { ...state, play: null, screen: { name: 'title' } };
  }
}
