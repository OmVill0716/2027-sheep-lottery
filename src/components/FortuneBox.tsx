import { images } from '../data/images';

export interface FortuneBoxProps {
  /** 並び順の番号（1始まり）。指定すると代替テキストに含める */
  order?: number;
  size?: 'large' | 'small';
}

/** 未開封のおみくじ箱 */
export function FortuneBox({ order, size = 'small' }: FortuneBoxProps) {
  const alt = order === undefined ? 'おみくじ箱' : `おみくじ箱 ${order}`;
  return (
    <figure className={`fortune-box fortune-box--${size}`}>
      <img className="fortune-box__img" src={images.fortunebox} alt={alt} />
      {order !== undefined && (
        <figcaption className="fortune-box__order" aria-hidden="true">
          {order}
        </figcaption>
      )}
    </figure>
  );
}
