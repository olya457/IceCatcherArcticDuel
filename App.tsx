import React, { useEffect } from 'react';
import { StatusBar, AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RootNavigator from './src/navigation/RootNavigator';
import Music from './src/native/Music';

const MUSIC_KEY = 'ICE_CATCHER_MUSIC_ON';

const App: React.FC = () => {
  useEffect(() => {
    let currentState: AppStateStatus = AppState.currentState;

    (async () => {
      const musicOn = (await AsyncStorage.getItem(MUSIC_KEY)) === 'true';
      if (musicOn && currentState === 'active') {
        Music.start();
      }
    })();

    const sub = AppState.addEventListener('change', async (nextState) => {
      if (nextState === currentState) return;
      currentState = nextState;

      const musicOn = (await AsyncStorage.getItem(MUSIC_KEY)) === 'true';
      if (!musicOn) {
        Music.stop();
        return;
      }

      if (nextState === 'active') {
        Music.start();
      } else {
        Music.stop();
      }
    });

    return () => {
      sub.remove();
      Music.stop();
    };
  }, []);

  return (
    <>
      <StatusBar barStyle="light-content" />
      <RootNavigator />
    </>
  );
};

export default App;
