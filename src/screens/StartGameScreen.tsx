import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Dimensions,
  Animated,
  Share,
  ScrollView,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, WeatherType } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'StartGame'>;

const DEFAULT_BG_IMAGE = require('../assets/background.png');
const TEXT_CARD_BG = require('../assets/onb_text_bg.png');
const ARIA_IMAGE = require('../assets/onb1_top.png');
const ROD_IMAGE = require('../assets/rod.png');
const FISH_RED = require('../assets/fish_red.png');
const FISH_BLUE = require('../assets/fish_blue.png');
const FISH_YELLOW = require('../assets/fish_yellow.png');

const { width, height } = Dimensions.get('window');

const TOTAL_ROUNDS = 10;
const ROUND_DURATION = 5;
const PARTICLE_COUNT = 30;

type Mode = 'game' | 'pecked' | 'result';

type StartGameParams = {
  players?: string[];
  bgImage?: number;
  weather?: WeatherType;
};

const SnowOverlay = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        duration: 4000 + Math.random() * 2000,
        fallAnim: new Animated.Value(Math.random()),
      })),
    [],
  );

  useEffect(() => {
    particles.forEach(p => {
      Animated.loop(
        Animated.timing(p.fallAnim, {
          toValue: 1,
          duration: p.duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ).start();
    });
  }, [particles]);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {particles.map(p => {
        const translateY = p.fallAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-height, height],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              stylesOverlay.snowDot,
              {
                left: `${p.x}%`,
                transform: [{ translateY }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const RainOverlay = () => {
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        duration: 200 + Math.random() * 200,
        fallAnim: new Animated.Value(Math.random()),
      })),
    [],
  );

  useEffect(() => {
    particles.forEach(p => {
      Animated.loop(
        Animated.timing(p.fallAnim, {
          toValue: 1,
          duration: p.duration,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ).start();
    });
  }, [particles]);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {particles.map(p => {
        const translateY = p.fallAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-height, height],
        });

        const opacity = p.fallAnim.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0.8, 0.4, 0.8],
        });

        return (
          <Animated.View
            key={p.id}
            style={[
              stylesOverlay.rainLine,
              {
                left: `${p.x}%`,
                opacity,
                transform: [{ translateY }],
              },
            ]}
          />
        );
      })}
    </View>
  );
};

const StartGameScreen: React.FC<Props> = ({ route, navigation }) => {
  const params = (route?.params as StartGameParams | undefined) ?? {};
  const backgroundSource = params.bgImage ?? DEFAULT_BG_IMAGE;
  const weather = params.weather;

  const playersFromParams = params.players ?? [];
  const players = useMemo(
    () =>
      playersFromParams.length > 0
        ? playersFromParams.slice(0, 5)
        : ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'],
    [playersFromParams],
  );

  const [mode, setMode] = useState<Mode>('game');
  const [round, setRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_DURATION);

  const [bittenIndex, setBittenIndex] = useState<number | null>(null);
  const [bittenFish, setBittenFish] = useState<any | null>(null);

  const [peckedPlayerName, setPeckedPlayerName] = useState<string | null>(null);
  const [peckedFish, setPeckedFish] = useState<any | null>(null);

  const [caughtCounts, setCaughtCounts] = useState<Record<string, number>>({});

  const highlightAnim = useRef(new Animated.Value(0)).current;
  const resultAppear = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (mode !== 'game') return;

    let timer: ReturnType<typeof setInterval> | null = null;
    setSecondsLeft(ROUND_DURATION);

    timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          if (timer) clearInterval(timer);
          onRoundBite();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [round, players.length, mode]);

  useEffect(() => {
    if (mode === 'result') {
      resultAppear.setValue(0);
      Animated.timing(resultAppear, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [mode, resultAppear]);

  const onRoundBite = () => {
    if (players.length === 0) return;

    const index = Math.floor(Math.random() * players.length);
    const fishList = [FISH_RED, FISH_BLUE, FISH_YELLOW];
    const fish = fishList[Math.floor(Math.random() * fishList.length)];
    const playerName = players[index];

    setBittenIndex(index);
    setBittenFish(fish);
    setPeckedPlayerName(playerName);
    setPeckedFish(fish);

    setCaughtCounts(prev => ({
      ...prev,
      [playerName]: (prev[playerName] ?? 0) + 1,
    }));

    highlightAnim.setValue(0);
    Animated.sequence([
      Animated.timing(highlightAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(600),
      Animated.timing(highlightAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setBittenIndex(null);
      setBittenFish(null);
      setMode('pecked');
    });
  };

  const handleExitHome = () => {
    navigation.replace('Home');
  };

  const handleDoneTask = () => {
    if (round < TOTAL_ROUNDS) {
      setRound(prev => prev + 1);
      setMode('game');
    } else {
      setMode('result');
    }
  };

  const handleTryAgain = () => {
    setCaughtCounts({});
    setRound(1);
    setMode('game');
  };

  const getSessionResults = () =>
    players.map(name => ({
      name,
      count: caughtCounts[name] ?? 0,
    }));

  const handleShareResult = async () => {
    const sorted = [...getSessionResults()].sort((a, b) => b.count - a.count);

    const text =
      sorted.length === 0
        ? 'Fishing session finished!'
        : 'Fishing results:\n' + sorted.map(r => `${r.name}: ${r.count}`).join('\n');

    try {
      await Share.share({ message: text });
    } catch {}
  };

  const handleOpenSessionHistory = () => {
    const results = getSessionResults();
    navigation.navigate('Session', {
      results,
      weather,
    });
  };

  const highlightScale = highlightAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.09],
  });

  const resultsArray = getSessionResults();
  const sortedResults = [...resultsArray].sort((a, b) => b.count - a.count);
  const maxCount = sortedResults.reduce(
    (max, item) => (item.count > max ? item.count : max),
    0,
  );
  const totalForFlex = maxCount > 0 ? maxCount : 1;

  const renderWeatherOverlay = () => {
    if (weather === 'snowy') return <SnowOverlay />;
    if (weather === 'rainy') return <RainOverlay />;
    return null;
  };

  const renderGameView = () => (
    <>
      <View style={styles.gameExitWrapper}>
        <TouchableOpacity
          style={styles.exitButton}
          onPress={handleExitHome}
          activeOpacity={0.85}
        >
          <Text style={styles.exitText}>Exit to home</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.roundTitleWrapper}>
        <Text style={styles.roundTitle}>
          Round {round}/{TOTAL_ROUNDS}
        </Text>
      </View>

      <View style={styles.cardWrapper}>
        <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
        <View style={styles.cardContent}>
          <View style={styles.cardTextBlock}>
            <Text style={styles.cardText}>
              Listen carefully, fisherman!{'\n'}
              One of you is about to get bitten.
            </Text>
            <Text style={styles.timerText}>
              0:{secondsLeft.toString().padStart(2, '0')}
            </Text>
          </View>
          <Image source={ARIA_IMAGE} style={styles.ariaImage} resizeMode="contain" />
        </View>
      </View>

      <View style={styles.rodsArea}>
        {players.map((name, index) => {
          const isBitten = index === bittenIndex;
          const Wrapper: typeof View | typeof Animated.View = isBitten ? Animated.View : View;
          const wrapperStyle = isBitten
            ? [styles.rodWrapper, { transform: [{ scale: highlightScale }] }]
            : styles.rodWrapper;

          return (
            <Wrapper key={index} style={wrapperStyle}>
              <View style={styles.rodInner}>
                <Image source={ROD_IMAGE} style={styles.rodImage} resizeMode="contain" />
                {isBitten && bittenFish && (
                  <Image source={bittenFish} style={styles.fishImage} resizeMode="contain" />
                )}
              </View>
              <View style={[styles.namePill, isBitten && styles.namePillHighlighted]}>
                <Text style={styles.nameText}>{name}</Text>
              </View>
            </Wrapper>
          );
        })}
      </View>
    </>
  );

  const renderPeckedView = () => (
    <>
      <View style={styles.roundTitleWrapperPecked}>
        <Text style={styles.roundTitle}>
          Round {round}/{TOTAL_ROUNDS}
        </Text>
      </View>

      <View style={styles.peckedCardWrapper}>
        <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
        <View style={styles.peckedContent}>
          <Text style={styles.peckedTitle}>The player was pecked:</Text>
          <Text style={styles.peckedPlayerName}>
            {peckedPlayerName ? peckedPlayerName.toUpperCase() : ''}
          </Text>

          <Image
            source={peckedFish || FISH_YELLOW}
            style={styles.peckedFish}
            resizeMode="contain"
          />

          <Text style={styles.peckedTaskText}>
            Listen carefully, fisherman!{'\n'}
            One of you is about to get bitten.
          </Text>
        </View>
      </View>

      <View style={styles.bottomControls}>
        <TouchableOpacity
          style={styles.doneButton}
          onPress={handleDoneTask}
          activeOpacity={0.85}
        >
          <Text style={styles.doneButtonText}>DONE!</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.doneButton, styles.exitBottomButton]}
          onPress={handleExitHome}
          activeOpacity={0.85}
        >
          <Text style={styles.doneButtonText}>Exit to home</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderResultView = () => {
    const translateY = resultAppear.interpolate({
      inputRange: [0, 1],
      outputRange: [20, 0],
    });

    return (
      <>
        <View style={styles.resultBlock}>
          <View style={styles.resultCardWrapper}>
            <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />

            <View style={styles.resultContent}>
              <Text style={[styles.resultTitle, styles.resultTitleInCard]}>RESULT</Text>

              <Animated.View
                style={[
                  styles.resultBody,
                  {
                    opacity: resultAppear,
                    transform: [{ translateY }],
                  },
                ]}
              >
                <Text style={styles.caughtLabel}>Caught:</Text>

                {sortedResults.map(item => {
                  const fillFlex = item.count;
                  const emptyFlex = Math.max(totalForFlex - item.count, 0);

                  return (
                    <View key={item.name} style={styles.resultRow}>
                      <View style={styles.resultBarBackground}>
                        <View style={[styles.resultBarFill, { flex: fillFlex }]} />
                        <View style={{ flex: emptyFlex }} />
                      </View>

                      <View style={styles.resultRowInner}>
                        <Text style={styles.resultNameText}>{item.name}</Text>
                        <Text style={styles.resultCountText}>{item.count}</Text>
                      </View>
                    </View>
                  );
                })}
              </Animated.View>
            </View>
          </View>
        </View>

        <View style={styles.bottomControls}>
          <TouchableOpacity
            style={styles.doneButton}
            onPress={handleTryAgain}
            activeOpacity={0.85}
          >
            <Text style={styles.doneButtonText}>Try again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={handleOpenSessionHistory}
            activeOpacity={0.85}
          >
            <Text style={styles.doneButtonText}>See session history</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.doneButton}
            onPress={handleShareResult}
            activeOpacity={0.85}
          >
            <Text style={styles.doneButtonText}>Share result</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.doneButton, styles.exitBottomButton]}
            onPress={handleExitHome}
            activeOpacity={0.85}
          >
            <Text style={styles.doneButtonText}>Exit to home</Text>
          </TouchableOpacity>
        </View>
      </>
    );
  };

  return (
    <ImageBackground source={backgroundSource} style={styles.background} resizeMode="cover">
      <View style={styles.weatherOverlayContainer}>{renderWeatherOverlay()}</View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        style={styles.fullScreenScroll}
      >
        <View style={styles.container}>
          {mode === 'game'
            ? renderGameView()
            : mode === 'pecked'
            ? renderPeckedView()
            : renderResultView()}
        </View>
      </ScrollView>
    </ImageBackground>
  );
};

export default StartGameScreen;

const ROD_WIDTH = 60;
const ROD_HEIGHT = 190;

const stylesOverlay = StyleSheet.create({
  snowDot: {
    position: 'absolute',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'white',
    opacity: 0.8,
  },
  rainLine: {
    position: 'absolute',
    width: 1.5,
    height: 12,
    backgroundColor: '#4E9FFD',
  },
});

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  weatherOverlayContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  fullScreenScroll: {
    flex: 1,
    zIndex: 2,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    paddingTop: 40,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  gameExitWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  exitButton: {
    paddingHorizontal: 32,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    borderWidth: 2,
    borderColor: '#4AB0FF',
  },
  exitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  roundTitleWrapper: {
    alignItems: 'center',
    marginBottom: 8,
  },
  roundTitleWrapperPecked: {
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 8,
  },
  roundTitle: {
    color: '#1A4BA5',
    fontSize: 26,
    fontWeight: '800',
  },

  resultTitle: {
    color: '#1A4BA5',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 2,
  },
  resultTitleInCard: {
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 16,
    marginLeft: 90,
  },

  resultBlock: {
    marginTop: 4,
  },
  resultCardWrapper: {
    alignSelf: 'center',
    width: Math.min(380, width - 24),
    aspectRatio: 3 / 4,
    marginTop: 10,
    marginBottom: 10,
  },
  resultContent: {
    position: 'absolute',
    inset: 0,
    paddingHorizontal: 32,
    paddingTop: 10,
    paddingBottom: 24,
  },
  resultBody: {
    marginTop: 20,
  },
  caughtLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#123352',
    marginBottom: 12,
  },
  resultRow: {
    minHeight: 56,
    marginBottom: 12,
    justifyContent: 'center',
    position: 'relative',
  },
  resultBarBackground: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#D6E6FF',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  resultBarFill: {
    backgroundColor: '#1154D8',
    borderRadius: 28,
  },
  resultRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  resultNameText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultCountText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#123352',
  },

  bottomControls: {
    alignItems: 'center',
    marginTop: 0,
    paddingBottom: 20,
  },
  doneButton: {
    width: width * 0.7,
    maxWidth: 360,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    borderWidth: 2,
    borderColor: '#4AB0FF',
    marginBottom: 10,
  },
  exitBottomButton: {
    opacity: 0.95,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },

  cardWrapper: {
    alignSelf: 'center',
    width: Math.min(380, width - 24),
    aspectRatio: 16 / 9,
    marginBottom: 24,
    marginLeft: 8,
  },
  cardBg: {
    width: '100%',
    height: '100%',
  },
  cardContent: {
    position: 'absolute',
    inset: 0,
    flexDirection: 'row',
    paddingHorizontal: 28,
    paddingTop: 40,
    paddingBottom: 20,
  },
  cardTextBlock: {
    flex: 1,
    justifyContent: 'center',
    paddingLeft: 16,
  },
  cardText: {
    color: '#123352',
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '500',
    marginBottom: 8,
  },
  timerText: {
    color: '#FF7A1A',
    fontSize: 26,
    fontWeight: '800',
  },
  ariaImage: {
    width: 120,
    height: '80%',
    marginLeft: 12,
  },
  rodsArea: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
    marginBottom: 8,
  },
  rodWrapper: {
    alignItems: 'center',
    width: ROD_WIDTH + 10,
  },
  rodInner: {
    width: ROD_WIDTH,
    height: ROD_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  rodImage: {
    width: ROD_WIDTH,
    height: ROD_HEIGHT,
  },
  fishImage: {
    position: 'absolute',
    bottom: 80,
    width: 54,
    height: 54,
  },
  namePill: {
    marginTop: 8,
    paddingHorizontal: 1,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#1154D8',
  },
  namePillHighlighted: {
    backgroundColor: '#23C552',
  },
  nameText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  peckedCardWrapper: {
    alignSelf: 'center',
    width: Math.min(380, width - 24),
    aspectRatio: 3 / 4,
    marginBottom: 24,
  },
  peckedContent: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    paddingTop: 80,
    paddingLeft: 54,
    paddingRight: 4,
  },
  peckedTitle: {
    fontSize: 18,
    color: '#123352',
    fontWeight: '600',
    marginBottom: 4,
  },
  peckedPlayerName: {
    fontSize: 26,
    color: '#1A4BA5',
    fontWeight: '900',
    marginBottom: 16,
  },
  peckedFish: {
    width: 120,
    height: 120,
    marginBottom: 18,
  },
  peckedTaskText: {
    textAlign: 'center',
    color: '#123352',
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
});
