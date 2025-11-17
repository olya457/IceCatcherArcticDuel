import TrackPlayer, {
  Capability,
  RepeatMode,
  State,
} from 'react-native-track-player';

let initialized = false;

async function ensurePlayer() {
  if (initialized) return;

  await TrackPlayer.setupPlayer();

  await TrackPlayer.updateOptions({
    capabilities: [Capability.Play, Capability.Pause, Capability.Stop],
    compactCapabilities: [Capability.Play, Capability.Pause],
  });

  await TrackPlayer.add([
    {
      id: 'bgm',
      url: require('../assets/bgm.mp3'),
      title: 'BGM',
    },
  ]);

  await TrackPlayer.setRepeatMode(RepeatMode.Queue);

  initialized = true;
}

export const Music = {
  async start() {
    await ensurePlayer();

    const state = await TrackPlayer.getState();
    if (state !== State.Playing) {
      await TrackPlayer.play();
    }
  },

  async stop() {
    if (!initialized) return;

    try {
      await TrackPlayer.pause();
      await TrackPlayer.seekTo(0);
    } catch {
    
    }
  },

  async setEnabled(on: boolean) {
    if (on) {
      await this.start();
    } else {
      await this.stop();
    }
  },
};

export default Music;
