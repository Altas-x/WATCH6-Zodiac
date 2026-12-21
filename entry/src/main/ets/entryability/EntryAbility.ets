import { UIAbility } from '@kit.AbilityKit';
import { window } from '@kit.ArkUI';

export default class EntryAbility extends UIAbility {
  private stage?: window.WindowStage;
  private stageChanged = (state: window.WindowStageEventType): void => {
    if (state === window.WindowStageEventType.ACTIVE) {
      const last: number = AppStorage.get<number>('zodiacWindowSequence') ?? 0;
      AppStorage.setOrCreate<number>('zodiacWindowSequence', last + 1);
    }
  };

  onWindowStageCreate(stage: window.WindowStage): void {
    this.stage = stage;
    PersistentStorage.persistProp<boolean>("zodiacAudioEnabled", true);
    try {
      stage.on('windowStageEvent', this.stageChanged);
    } catch {
      console.warn('WristCharm window events unavailable');
    }
    stage.loadContent('pages/Index', (error) => {
      if (error.code) {
        console.error('Unable to load pages/Index, code ' + error.code);
      }
    });
  }

  onWindowStageDestroy(): void {
    try {
      this.stage?.off('windowStageEvent', this.stageChanged);
    } catch {
      console.warn('WristCharm window stage unavailable');
    }
    this.stage = undefined;
  }
}
