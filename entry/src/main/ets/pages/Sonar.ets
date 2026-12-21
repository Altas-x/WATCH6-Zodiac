import { media } from '@kit.MediaKit';
import { audio } from '@kit.AudioKit';
import { resourceManager } from '@kit.LocalizationKit';
import { vibrator } from '@kit.SensorServiceKit';

// 用户最后希望播放的音色和实际播放句柄分开保存。加载、切换和关闭都能使旧的请求失效。
export class Sonar {
  private queue: Promise<void> = Promise.resolve();
  private session: number = 0;
  private serial: number = 0;
  private started: number = -1;
  private visible: boolean = false;
  private pool?: media.SoundPool;
  private owner?: resourceManager.ResourceManager;
  private paths: string[] = [];
  private ids: number[] = [];
  private ready: Set<number> = new Set<number>();
  private stream: number = -1;
  private wanted: number = -1;

  open(owner: resourceManager.ResourceManager): void {
    if (this.visible) {
      return;
    }
    this.visible = true;
    const current = ++this.session;
    this.queue = this.queue.then(() => this.load(owner, current));
  }

  private async load(owner: resourceManager.ResourceManager, current: number): Promise<void> {
    if (current !== this.session || !canIUse('SystemCapability.Multimedia.Media.SoundPool') ||
      !canIUse('SystemCapability.Multimedia.Media.Core') || !canIUse('SystemCapability.Multimedia.Audio.Core')) {
      return;
    }
    try {
      const info: audio.AudioRendererInfo = { usage: audio.StreamUsage.STREAM_USAGE_MUSIC, rendererFlags: 0 };
      const player = await media.createSoundPool(1, info);
      this.pool = player;
      this.owner = owner;
      player.on('loadComplete', (id: number) => {
        if (current === this.session && this.pool === player) {
          this.ready.add(id);
          this.tryPlay();
        }
      });
      for (let k = 0; k < 13 && current === this.session; k++) {
        const path = 'sonar_' + (k < 10 ? '0' : '') + k.toString() + '.wav';
        try {
          const f = owner.getRawFdSync(path);
          this.paths.push(path);
          const id = await player.load(f.fd, f.offset, f.length);
          if (current !== this.session) {
            return;
          }
          this.ids[k] = id;
          this.tryPlay();
        } catch {
          console.warn('Zodiac sound not available');
        }
      }
    } catch {
      console.warn('Zodiac audio unavailable on this device');
    }
  }

  play(index: number): void {
    this.stop();
    this.wanted = index;
    this.tryPlay();
  }

  private async tryPlay(): Promise<void> {
    const player = this.pool;
    const ticket = this.serial;
    if (this.wanted < 0 || !this.visible || !player || this.started === ticket) {
      return;
    }
    const id = this.ids[this.wanted];
    if (id === undefined || !this.ready.has(id)) {
      return;
    }
    this.started = ticket;
    try {
      // 仅合璧页（索引 12）使用最大流音量，系统媒体音量仍由用户控制。
      const volume: number = this.wanted === 12 ? 1.0 : 0.48;
      const params: media.PlayParameters = { loop: -1, leftVolume: volume, rightVolume: volume, priority: 0 };
      const handle = await player.play(id, params);
      if (ticket !== this.serial || !this.visible || player !== this.pool || this.wanted < 0) {
        await player.stop(handle);
        return;
      }
      this.stream = handle;
    } catch {
      console.warn('Zodiac tone could not start');
    }
  }

  async stop(): Promise<void> {
    ++this.serial;
    this.wanted = -1;
    const handle = this.stream;
    this.stream = -1;
    const player = this.pool;
    if (player && handle >= 0) {
      try {
        await player.stop(handle);
      } catch {
        console.info('Zodiac tone already stopped');
      }
    }
  }

  async pulse(ms: number): Promise<void> {
    if (!this.visible) {
      return;
    }
    try {
      await vibrator.startVibration({ type: 'time', duration: ms }, { usage: 'touch' });
    } catch {
      console.info('Haptics unavailable');
    }
  }

  close(): void {
    if (!this.visible) {
      return;
    }
    this.visible = false;
    ++this.session;
    this.stop();
    this.queue = this.queue.then(() => this.release());
  }

  private async release(): Promise<void> {
    const player = this.pool;
    const owner = this.owner;
    this.pool = undefined;
    this.owner = undefined;
    this.ids = [];
    this.ready.clear();
    if (player) {
      try {
        await player.release();
      } catch {
        console.info('Zodiac pool already released');
      }
    }
    if (owner) {
      for (let i = 0; i < this.paths.length; ++i) {
        try {
          owner.closeRawFdSync(this.paths[i]);
        } catch {
          console.info('Zodiac descriptor already closed');
        }
      }
    }
    this.paths = [];
  }
}
