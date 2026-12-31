export interface OddsItemProps {
  name: string;
  image: string;
  imageAlt: string;
  /** 「40%」や「脱柵」などの表示 */
  rateLabel: string;
  /** 最後の項目の強調表示 */
  highlight?: boolean;
}

/** 提供割合の1項目。名前、画像、提供割合の順に縦に並べる */
export function OddsItem({ name, image, imageAlt, rateLabel, highlight = false }: OddsItemProps) {
  return (
    <figure className={`odds-item${highlight ? ' is-highlight' : ''}`}>
      <figcaption className="odds-item__name">{name}</figcaption>
      <img className="odds-item__img" src={image} alt={imageAlt} />
      <p className="odds-item__rate">{rateLabel}</p>
    </figure>
  );
}
