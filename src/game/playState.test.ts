import { describe, expect, it } from 'vitest';
import { PRIZE_BY_ID, type PrizeId } from '../data/prizes';
import type { PlayDraw } from './draw';
import { initialPlayState, playReducer, type PlayAction, type PlayState } from './playState';

const TEN_IDS: PrizeId[] = ['goat', 'alpaca', 'goat', 'cow', 'butler', 'camel', 'goat', 'wool-sweater', 'alpaca', 'jingisukan'];

const singleDraw: PlayDraw = { mode: 'single', results: [PRIZE_BY_ID.cow], revealEffect: 'sparkle' };
const tenDraw: PlayDraw = { mode: 'ten', results: TEN_IDS.map((id) => PRIZE_BY_ID[id]), rarePosition: 3 };

function run(actions: PlayAction[], from: PlayState = initialPlayState): PlayState {
  return actions.reduce(playReducer, from);
}

describe('初期状態', () => {
  it('タイトルで演出スキップOFF', () => {
    expect(initialPlayState.screen).toEqual({ name: 'title' });
    expect(initialPlayState.skipEnabled).toBe(false);
    expect(initialPlayState.play).toBeNull();
  });
});

describe('1連', () => {
  it('OFFなら演出へ、完了で結果、提供割合、タイトルへ戻る', () => {
    let s = run([{ type: 'start', draw: singleDraw }]);
    expect(s.screen).toEqual({ name: 'opening', position: 1 });
    expect(s.play?.results).toHaveLength(1);
    const playId = s.play!.id;
    s = run([{ type: 'finishOpening', playId, position: 1 }], s);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
    s = run([{ type: 'showOdds' }], s);
    expect(s.screen).toEqual({ name: 'odds' });
    s = run([{ type: 'backToTitle' }], s);
    expect(s.screen).toEqual({ name: 'title' });
    expect(s.play).toBeNull();
  });

  it('ONなら演出を省いて結果へ進む', () => {
    const s = run([{ type: 'toggleSkip' }, { type: 'start', draw: singleDraw }]);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
  });

  it('結果は開始時に確定し、進行しても同じ配列を参照する', () => {
    const s1 = run([{ type: 'start', draw: singleDraw }]);
    const s2 = run([{ type: 'finishOpening', playId: s1.play!.id, position: 1 }, { type: 'showOdds' }], s1);
    expect(s2.play?.results).toBe(s1.play?.results);
  });

  it('1連の結果からは一斉開封・次へ・結果一覧へを受け付けない', () => {
    const s = run([{ type: 'toggleSkip' }, { type: 'start', draw: singleDraw }]);
    for (const type of ['openAll', 'next', 'showAll'] as const) {
      expect(playReducer(s, { type })).toBe(s);
    }
  });
});

describe('10連', () => {
  it('10箱の画面に進み、開封でOFFなら1件目の演出へ', () => {
    let s = run([{ type: 'start', draw: tenDraw }]);
    expect(s.screen).toEqual({ name: 'ten-boxes' });
    expect(s.play?.results).toHaveLength(10);
    s = run([{ type: 'open' }], s);
    expect(s.screen).toEqual({ name: 'opening', position: 1 });
  });

  it('最後まで個別に確認すると、9件目は次へ、10件目は結果一覧へ', () => {
    let s = run([{ type: 'toggleSkip' }, { type: 'start', draw: tenDraw }, { type: 'open' }]);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
    for (let i = 2; i <= 9; i++) {
      s = run([{ type: 'next' }], s);
      expect(s.screen).toEqual({ name: 'result', position: i });
    }
    // 9件目では「結果一覧へ」は無効、「次へ」で10件目へ
    expect(playReducer(s, { type: 'showAll' })).toBe(s);
    s = run([{ type: 'next' }], s);
    expect(s.screen).toEqual({ name: 'result', position: 10 });
    // 10件目では「次へ」「一斉開封する」は無効
    expect(playReducer(s, { type: 'next' })).toBe(s);
    expect(playReducer(s, { type: 'openAll' })).toBe(s);
    s = run([{ type: 'showAll' }], s);
    expect(s.screen).toEqual({ name: 'all-results' });
    s = run([{ type: 'showOdds' }], s);
    expect(s.screen).toEqual({ name: 'odds' });
  });

  it('10箱の画面から一斉開封で全結果一覧へ', () => {
    const s = run([{ type: 'start', draw: tenDraw }, { type: 'openAll' }]);
    expect(s.screen).toEqual({ name: 'all-results' });
  });

  it('9件目から一斉開封すると10件目を省いて全結果一覧へ。結果配列は同じ', () => {
    const start = run([{ type: 'toggleSkip' }, { type: 'start', draw: tenDraw }]);
    const actions: PlayAction[] = [{ type: 'open' }, ...Array<PlayAction>(8).fill({ type: 'next' })];
    let s = run(actions, start);
    expect(s.screen).toEqual({ name: 'result', position: 9 });
    s = run([{ type: 'openAll' }], s);
    expect(s.screen).toEqual({ name: 'all-results' });
    expect(s.play?.results).toBe(start.play?.results);
  });

  it('次へは、その時点の設定で演出か結果かを決める', () => {
    let s = run([{ type: 'toggleSkip' }, { type: 'start', draw: tenDraw }, { type: 'open' }]);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
    s = run([{ type: 'toggleSkip' }, { type: 'next' }], s);
    expect(s.skipEnabled).toBe(false);
    expect(s.screen).toEqual({ name: 'opening', position: 2 });
  });

  it('レア演出の位置は開始時に確定し、進行しても変わらない', () => {
    let s = run([{ type: 'start', draw: tenDraw }, { type: 'open' }]);
    s = run([{ type: 'finishOpening', playId: s.play!.id, position: 1 }, { type: 'next' }], s);
    expect(s.play?.mode === 'ten' && s.play.rarePosition).toBe(3);
  });
});

describe('演出終了の競合', () => {
  it('最初の通知だけで結果へ進み、遅れて届いた同じ通知は無視する', () => {
    let s = run([{ type: 'start', draw: tenDraw }, { type: 'open' }]);
    const playId = s.play!.id;
    // 画像のタップ
    s = run([{ type: 'finishOpening', playId, position: 1 }], s);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
    // 遅れて届いた演出完了
    expect(playReducer(s, { type: 'finishOpening', playId, position: 1 })).toBe(s);
  });

  it('前の位置の遅い通知は次の演出を終わらせない', () => {
    let s = run([{ type: 'start', draw: tenDraw }, { type: 'open' }]);
    const playId = s.play!.id;
    s = run([{ type: 'finishOpening', playId, position: 1 }, { type: 'next' }], s);
    expect(s.screen).toEqual({ name: 'opening', position: 2 });
    expect(playReducer(s, { type: 'finishOpening', playId, position: 1 })).toBe(s);
  });

  it('前のプレイの遅い通知は新しいプレイの演出を終わらせない', () => {
    let s = run([{ type: 'start', draw: singleDraw }]);
    const oldId = s.play!.id;
    s = run([{ type: 'finishOpening', playId: oldId, position: 1 }, { type: 'showOdds' }, { type: 'backToTitle' }], s);
    s = run([{ type: 'start', draw: singleDraw }], s);
    expect(s.play!.id).not.toBe(oldId);
    expect(s.screen).toEqual({ name: 'opening', position: 1 });
    expect(playReducer(s, { type: 'finishOpening', playId: oldId, position: 1 })).toBe(s);
  });
});

describe('演出スキップの設定', () => {
  it('演出中・全結果一覧・提供割合では変更できない', () => {
    const opening = run([{ type: 'start', draw: tenDraw }, { type: 'open' }]);
    expect(playReducer(opening, { type: 'toggleSkip' })).toBe(opening);
    const all = run([{ type: 'start', draw: tenDraw }, { type: 'openAll' }]);
    expect(playReducer(all, { type: 'toggleSkip' })).toBe(all);
    const odds = run([{ type: 'showOdds' }], all);
    expect(playReducer(odds, { type: 'toggleSkip' })).toBe(odds);
  });

  it('タイトル・10箱・個別結果では変更できる', () => {
    let s = run([{ type: 'toggleSkip' }]);
    expect(s.skipEnabled).toBe(true);
    s = run([{ type: 'start', draw: tenDraw }, { type: 'toggleSkip' }], s);
    expect(s.skipEnabled).toBe(false);
    s = run([{ type: 'toggleSkip' }, { type: 'open' }], s);
    expect(s.screen).toEqual({ name: 'result', position: 1 });
    s = run([{ type: 'toggleSkip' }], s);
    expect(s.skipEnabled).toBe(false);
  });

  it('「最初に戻る」で結果を破棄し、設定は引き継ぐ', () => {
    const s = run([
      { type: 'toggleSkip' },
      { type: 'start', draw: tenDraw },
      { type: 'openAll' },
      { type: 'showOdds' },
      { type: 'backToTitle' },
    ]);
    expect(s.screen).toEqual({ name: 'title' });
    expect(s.play).toBeNull();
    expect(s.skipEnabled).toBe(true);
  });
});

describe('受け付けない操作', () => {
  it('タイトル以外では開始できない', () => {
    const s = run([{ type: 'start', draw: tenDraw }]);
    expect(playReducer(s, { type: 'start', draw: singleDraw })).toBe(s);
  });

  it('提供割合以外からはタイトルへ戻らない', () => {
    const s = run([{ type: 'start', draw: tenDraw }]);
    expect(playReducer(s, { type: 'backToTitle' })).toBe(s);
  });
});
