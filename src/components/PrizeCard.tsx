import type { Prize } from '../data/prizes';

export interface PrizeCardProps {
  prize: Prize;
  /** 一覧で使う並び順の番号（1始まり） */
  order?: number;
}

/** 全結果一覧で使う、画像と名前の1組 */
export function PrizeCard({ prize, order }: PrizeCardProps) {
  return (
    <figure className="prize-card">
      {order !== undefined && <span className="prize-card__order">{order}</span>}
      <img className="prize-card__img" src={prize.image} alt={prize.name} />
      <figcaption className="prize-card__name">{prize.name}</figcaption>
    </figure>
  );
}
