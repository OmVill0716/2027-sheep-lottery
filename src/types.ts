/** 1連で結果に切り替わるときの効果（3種類） */
export type RevealEffect = 'glow' | 'sparkle' | 'sweep';

export const REVEAL_EFFECTS: readonly RevealEffect[] = ['glow', 'sparkle', 'sweep'];

export const REVEAL_EFFECT_LABELS: Readonly<Record<RevealEffect, string>> = {
  glow: '金色の光がふわっと広がる',
  sparkle: '光の粒が左右に散る',
  sweep: '光が斜めにさっと走る',
};

/** 10連の総数 */
export const TEN_DRAW_COUNT = 10;
