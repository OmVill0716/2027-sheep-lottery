export interface ProgressLabelProps {
  current: number;
  total: number;
}

/** 10連の「3 / 10」表示 */
export function ProgressLabel({ current, total }: ProgressLabelProps) {
  return (
    <p className="progress-label" aria-label={`${total}件中${current}件目`}>
      {current} / {total}
    </p>
  );
}
