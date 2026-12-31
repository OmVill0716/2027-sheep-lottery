import { Button, ButtonRow } from '../components/Button';
import { FortuneBox } from '../components/FortuneBox';
import { ScreenLayout } from '../components/ScreenLayout';
import { TEN_DRAW_COUNT } from '../types';

export interface TenBoxesScreenProps {
  skipEnabled: boolean;
  onToggleSkip: () => void;
  onOpen: () => void;
  onOpenAll: () => void;
}

/** 2. 10箱。未開封のおみくじ箱を10個並べる */
export function TenBoxesScreen({ skipEnabled, onToggleSkip, onOpen, onOpenAll }: TenBoxesScreenProps) {
  return (
    <ScreenLayout name="ten-boxes" corner={{ kind: 'toggle', skipEnabled, onToggle: onToggleSkip }}>
      <h1 className="screen-heading">10連</h1>
      <ol className="grid-ten" aria-label="未開封のおみくじ箱">
        {Array.from({ length: TEN_DRAW_COUNT }, (_, i) => (
          <li key={i} className="grid-ten__cell">
            <FortuneBox order={i + 1} />
          </li>
        ))}
      </ol>
      <ButtonRow>
        <Button onClick={onOpen}>開封する</Button>
        <Button variant="secondary" onClick={onOpenAll}>
          一斉開封する
        </Button>
      </ButtonRow>
    </ScreenLayout>
  );
}
