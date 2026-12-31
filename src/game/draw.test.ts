import { describe, expect, it } from 'vitest';
import { PRIZES, TOTAL_RATE } from '../data/prizes';
import { REVEAL_EFFECTS, TEN_DRAW_COUNT } from '../types';
import { createPlayDraw, drawPrize, drawPrizes, pickIndex, type Random } from './draw';

/** 指定した値を順に返す乱数。尽きたら最初に戻る */
function sequence(...values: number[]): Random {
  let i = 0;
  return () => values[i++ % values.length];
}

describe('提供割合', () => {
  it('合計が100%になる', () => {
    expect(TOTAL_RATE).toBe(100);
    expect(PRIZES.reduce((sum, p) => sum + p.rate, 0)).toBe(100);
  });

  it('仕様の表の順と割合で7種類を定義している', () => {
    expect(PRIZES.map((p) => [p.name, p.rate])).toEqual([
      ['ヤギ', 40],
      ['アルパカ', 25],
      ['ウシ', 15],
      ['ラクダ', 10],
      ['羊毛セーター', 5],
      ['ジンギスカン', 4],
      ['執事', 1],
    ]);
  });
});

describe('drawPrize の境界', () => {
  // 累積割合 40 / 65 / 80 / 90 / 95 / 99 / 100 の境目を確認する
  const cases: Array<[number, string]> = [
    [0, 'ヤギ'],
    [0.3999, 'ヤギ'],
    [0.4, 'アルパカ'],
    [0.6499, 'アルパカ'],
    [0.65, 'ウシ'],
    [0.7999, 'ウシ'],
    [0.8, 'ラクダ'],
    [0.8999, 'ラクダ'],
    [0.9, '羊毛セーター'],
    [0.9499, '羊毛セーター'],
    [0.95, 'ジンギスカン'],
    [0.9899, 'ジンギスカン'],
    [0.99, '執事'],
    [0.999999, '執事'],
  ];

  it.each(cases)('乱数 %f は %s', (value, name) => {
    expect(drawPrize(() => value).name).toBe(name);
  });

  it('乱数が1を返しても最後の対象に収める', () => {
    expect(drawPrize(() => 1).name).toBe('執事');
  });

  it('多数回の抽選で割合に近い頻度になる', () => {
    // mulberry32 で再現性のある乱数を作る
    let seed = 12345;
    const random: Random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const n = 100_000;
    const counts = new Map<string, number>();
    for (let i = 0; i < n; i++) {
      const name = drawPrize(random).name;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    for (const prize of PRIZES) {
      // 10万回では標準誤差が最大でも約0.16ポイントのため、0.5ポイント以内を許容する
      expect(Math.abs((counts.get(prize.name) ?? 0) / n - prize.rate / 100)).toBeLessThan(0.005);
    }
  });
});

describe('pickIndex', () => {
  it('0以上n未満を返す', () => {
    expect(pickIndex(3, () => 0)).toBe(0);
    expect(pickIndex(3, () => 0.3333)).toBe(0);
    expect(pickIndex(3, () => 0.3334)).toBe(1);
    expect(pickIndex(3, () => 0.9999)).toBe(2);
    expect(pickIndex(3, () => 1)).toBe(2);
  });
});

describe('drawPrizes', () => {
  it('各枠を独立に抽選し、重複を許容する（確定枠なし）', () => {
    const results = drawPrizes(TEN_DRAW_COUNT, () => 0);
    expect(results).toHaveLength(10);
    expect(results.every((p) => p.name === 'ヤギ')).toBe(true);
  });

  it('枠ごとに乱数を1つずつ使う', () => {
    const results = drawPrizes(3, sequence(0.99, 0.5, 0.1));
    expect(results.map((p) => p.name)).toEqual(['執事', 'アルパカ', 'ヤギ']);
  });
});

describe('createPlayDraw', () => {
  it('1連は結果1件と、3種類の効果から1つを確定する', () => {
    const draw = createPlayDraw('single', sequence(0.5, 0.7));
    expect(draw.mode).toBe('single');
    expect(draw.results.map((p) => p.name)).toEqual(['アルパカ']);
    if (draw.mode !== 'single') throw new Error('1連ではない');
    expect(draw.revealEffect).toBe('sweep');
  });

  it.each([
    [0, 'glow'],
    [0.34, 'sparkle'],
    [0.67, 'sweep'],
  ] as const)('1連の効果は等確率に3分割する（乱数 %f → %s）', (value, effect) => {
    const draw = createPlayDraw('single', sequence(0, value));
    if (draw.mode !== 'single') throw new Error('1連ではない');
    expect(draw.revealEffect).toBe(effect);
    expect(REVEAL_EFFECTS).toContain(effect);
  });

  it('10連は結果10件と、レア演出の位置1つを確定する', () => {
    const values = [0.1, 0.45, 0.7, 0.85, 0.92, 0.97, 0.995, 0, 0, 0, 0.95];
    const draw = createPlayDraw('ten', sequence(...values));
    expect(draw.mode).toBe('ten');
    expect(draw.results.map((p) => p.name)).toEqual([
      'ヤギ',
      'アルパカ',
      'ウシ',
      'ラクダ',
      '羊毛セーター',
      'ジンギスカン',
      '執事',
      'ヤギ',
      'ヤギ',
      'ヤギ',
    ]);
    if (draw.mode !== 'ten') throw new Error('10連ではない');
    expect(draw.rarePosition).toBe(10);
  });

  it('10連のレア演出の位置は1〜10から抽選結果と独立に選ぶ', () => {
    const first = createPlayDraw('ten', sequence(...Array(10).fill(0.5), 0));
    const last = createPlayDraw('ten', sequence(...Array(10).fill(0.5), 0.9999));
    if (first.mode !== 'ten' || last.mode !== 'ten') throw new Error('10連ではない');
    expect(first.rarePosition).toBe(1);
    expect(last.rarePosition).toBe(10);
    // 抽選結果は同じでも位置だけ変わる
    expect(first.results).toEqual(last.results);
  });
});
