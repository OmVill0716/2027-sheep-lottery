import { OpeningStage, type OpeningStageProps } from '../components/OpeningStage';
import { ScreenLayout } from '../components/ScreenLayout';

export type OpeningScreenProps = OpeningStageProps;

/** 3. 開封演出。右上は「演出中」のステータス表示に切り替える */
export function OpeningScreen(props: OpeningScreenProps) {
  return (
    <ScreenLayout name="opening" corner={{ kind: 'playing' }}>
      <OpeningStage {...props} />
    </ScreenLayout>
  );
}
