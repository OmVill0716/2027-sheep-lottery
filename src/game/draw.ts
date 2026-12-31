/**
 * 抽選処理。乱数関数を引数で受け取る純粋な処理にまとめ、テストで乱数を固定できるようにする。
 * 乱数関数は Math.random と同じく 0 以上 1 未満の値を返すものとする。
 */
import { PRIZES, type Prize } from '../data/prizes';
import { REVEAL_EFFECTS, TEN_DRAW_COUNT, type RevealEffect } from '../types';

export type Random = () => number;

export type DrawMode = 'single' | 'ten';

/** 0以上n未満の整数を等確率で選ぶ */
export function pickIndex(n: number, random: Random): number {
  const index = Math.floor(random() * n);
  // 乱数が想定外に1以上を返しても範囲外にしない
  return Math.min(Math.max(index, 0), n - 1);
}

/** 提供割合に従って1件を抽選する */
export function drawPrize(random: Random, prizes: readonly Prize[] = PRIZES): Prize {
  const total = prizes.reduce((sum, prize) => sum + prize.rate, 0);
  const point = random() * total;
  let cumulative = 0;
  for (const prize of prizes) {
    cumulative += prize.rate;
    if (point < cumulative) return prize;
  }
  return prizes[prizes.length - 1];
}

/** 各枠を独立に抽選する。重複を許容し、確定枠は設けない */
export function drawPrizes(count: number, random: Random): Prize[] {
  return Array.from({ length: count }, () => drawPrize(random));
}

export interface SinglePlayDraw {
  mode: 'single';
  /** 抽選順の結果（1件） */
  results: readonly Prize[];
  /** 結果に切り替わるときの効果 */
  revealEffect: RevealEffect;
}

export interface TenPlayDraw {
  mode: 'ten';
  /** 抽選順の結果（10件） */
  results: readonly Prize[];
  /** レア演出を加える位置（1〜10） */
  rarePosition: number;
}

export type PlayDraw = SinglePlayDraw | TenPlayDraw;

/**
 * 1連・10連を選んだ時点で、結果と演出をまとめて確定する。
 * 演出の種類や対象位置は抽選結果とは独立に選ぶ。
 */
export function createPlayDraw(mode: DrawMode, random: Random): PlayDraw {
  if (mode === 'single') {
    const results = drawPrizes(1, random);
    const revealEffect = REVEAL_EFFECTS[pickIndex(REVEAL_EFFECTS.length, random)];
    return { mode, results, revealEffect };
  }
  const results = drawPrizes(TEN_DRAW_COUNT, random);
  const rarePosition = pickIndex(TEN_DRAW_COUNT, random) + 1;
  return { mode, results, rarePosition };
}
