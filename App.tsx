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
      const stored = await AsyncStorage.getItem(MUSIC_KEY);
    
      const musicOn = stored === null ? true : stored === 'true';

      if (stored === null) {
        await AsyncStorage.setItem(MUSIC_KEY, 'true');
      }

      if (musicOn && currentState === 'active') {
        await Music.start();
      }
    })();

    const sub = AppState.addEventListener('change', async nextState => {
      if (nextState === currentState) return;
      currentState = nextState;

      const stored = await AsyncStorage.getItem(MUSIC_KEY);
      const musicOn = stored === null ? true : stored === 'true';

      if (!musicOn) {
     
        await Music.stop();
        return;
      }

      if (nextState === 'active') {
        await Music.start();
      } else {
        await Music.stop();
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
