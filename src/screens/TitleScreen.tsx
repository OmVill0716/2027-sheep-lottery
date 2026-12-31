import { Button, ButtonRow } from '../components/Button';
import { FortuneBox } from '../components/FortuneBox';
import { ScreenLayout } from '../components/ScreenLayout';

export interface TitleScreenProps {
  skipEnabled: boolean;
  onToggleSkip: () => void;
  onDrawSingle: () => void;
  onDrawTen: () => void;
}

/** 1. タイトル */
export function TitleScreen({ skipEnabled, onToggleSkip, onDrawSingle, onDrawTen }: TitleScreenProps) {
  return (
    <ScreenLayout name="title" corner={{ kind: 'toggle', skipEnabled, onToggle: onToggleSkip }}>
      <h1 className="title__heading">2027年 新春羊くじ</h1>
      <p className="title__tagline">今年こそ、羊に会える気がする。</p>
      <FortuneBox size="large" />
      <ButtonRow>
        <Button onClick={onDrawSingle}>1連を引く</Button>
        <Button onClick={onDrawTen}>10連を引く</Button>
      </ButtonRow>
    </ScreenLayout>
  );
}
