export type SkipControlState =
  | { kind: 'toggle'; skipEnabled: boolean; onToggle: () => void }
  | { kind: 'playing' }
  | { kind: 'hidden' };

/** 右上の「演出スキップ」設定、または演出中のステータス表示 */
export function SkipControl(props: SkipControlState) {
  if (props.kind === 'hidden') return null;

  if (props.kind === 'playing') {
    return (
      <span className="skip-status" role="status">
        <span className="skip-status__dot" aria-hidden="true" />
        演出中
      </span>
    );
  }

  const { skipEnabled, onToggle } = props;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={skipEnabled}
      className={`skip-toggle${skipEnabled ? ' is-on' : ''}`}
      onClick={onToggle}
    >
      <span className="skip-toggle__label">演出スキップ</span>
      <span className="skip-toggle__value">{skipEnabled ? 'ON' : 'OFF'}</span>
    </button>
  );
}
