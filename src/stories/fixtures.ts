/**
 * Storybook専用の固定サンプルデータ。
 * 本番の抽選は src/game/draw.ts で行う。ここでは乱数を使わず、常に同じ結果を返す。
 */
import { PRIZE_BY_ID, PRIZES, type Prize, type PrizeId } from '../data/prizes';
import type { RevealEffect } from '../types';

/** 1連の固定結果 */
export const SAMPLE_SINGLE_RESULT: Prize = PRIZE_BY_ID.alpaca;

/** 1連の固定の切り替え効果 */
export const SAMPLE_SINGLE_EFFECT: RevealEffect = 'glow';

const TEN_IDS: readonly PrizeId[] = [
  'goat',
  'alpaca',
  'goat',
  'cow',
  'butler',
  'camel',
  'goat',
  'wool-sweater',
  'alpaca',
  'jingisukan',
];

/** 10連の固定結果（抽選順）。重複を含む */
export const SAMPLE_TEN_RESULTS: readonly Prize[] = TEN_IDS.map((id) => PRIZE_BY_ID[id]);

/** 10連でレア演出を加える固定の位置（1〜10） */
export const SAMPLE_RARE_POSITION = 5;

/** 演出の確認を速くしたいときの短い秒数 */
export const QUICK_TIMING = { shakingMs: 900, rareMs: 1200, revealMs: 900 } as const;

/** Storybookのcontrolで結果を選ぶための対応表 */
export const PRIZE_OPTIONS = Object.fromEntries(PRIZES.map((p) => [p.name, p.id])) as Record<
  string,
  PrizeId
>;
