import { images } from './images';

export type PrizeId =
  | 'goat'
  | 'alpaca'
  | 'cow'
  | 'camel'
  | 'wool-sweater'
  | 'jingisukan'
  | 'butler';

export interface Prize {
  id: PrizeId;
  name: string;
  /** 提供割合（%） */
  rate: number;
  image: string;
}

/** 排出対象。並びは仕様の表の順。 */
export const PRIZES: readonly Prize[] = [
  { id: 'goat', name: 'ヤギ', rate: 40, image: images.goat },
  { id: 'alpaca', name: 'アルパカ', rate: 25, image: images.alpaca },
  { id: 'cow', name: 'ウシ', rate: 15, image: images.cow },
  { id: 'camel', name: 'ラクダ', rate: 10, image: images.camel },
  { id: 'wool-sweater', name: '羊毛セーター', rate: 5, image: images.woolSweater },
  { id: 'jingisukan', name: 'ジンギスカン', rate: 4, image: images.jingisukan },
  { id: 'butler', name: '執事', rate: 1, image: images.butler },
];

export const PRIZE_BY_ID: Readonly<Record<PrizeId, Prize>> = Object.fromEntries(
  PRIZES.map((prize) => [prize.id, prize]),
) as Record<PrizeId, Prize>;

/** 提供割合の画面でのみ表示する最後の項目 */
export const ODDS_FINAL_ENTRY = {
  name: '羊',
  label: '脱柵',
  image: images.escaped,
  imageAlt: '壊れた柵と足跡',
} as const;

export const TOTAL_RATE = PRIZES.reduce((sum, prize) => sum + prize.rate, 0);
