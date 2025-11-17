import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  Dimensions,
  Share,
  ScrollView, 
  ImageProps, 
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Session'>;
const BG_IMAGE = require('../assets/background.png');
const TEXT_CARD_BG = require('../assets/onb_text_bg.png');
const ARIA_IMAGE = require('../assets/onb1_top.png');
const WEATHER_SUN = require('../assets/weather_sun.png');
const WEATHER_SNOW = require('../assets/weather_snow.png');
const WEATHER_RAIN = require('../assets/weather_rain.png');
const BACK_ICON = require('../assets/back.png');
const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(380, width - 32);
const STORAGE_KEY = 'ICE_CATCHER_SESSIONS';

type SessionResult = {
  name: string;
  count: number;
};

type WeatherCode = 'sunny' | 'snowy' | 'rainy';

type StoredSession = {
  id: string;
  date: string;
  weather: WeatherCode;
  results: SessionResult[];
};

type SessionSummary = {
  id: string;
  date: string;
  weatherLabel: string;
  weatherIcon: ImageProps['source'];
  playersCount: number;
  notBittenName: string;
};

const getWeatherData = (weather: WeatherCode | undefined): {
  label: string;
  icon: ImageProps['source'];
} => {
  switch (weather) {
    case 'sunny':
      return { label: 'Sunny', icon: WEATHER_SUN };
    case 'rainy':
      return { label: 'Rainy', icon: WEATHER_RAIN };
    case 'snowy':
    default:
      return { label: 'Snowy', icon: WEATHER_SNOW };
  }
};

const createSummary = (session: StoredSession): SessionSummary => {
  const weatherData = getWeatherData(session.weather);
  const date = new Date(session.date);
  const formattedDate = date.toLocaleDateString('en-GB'); 

  const results = session.results;
  const playersCount = results.length;
  if (playersCount === 0) {
    return {
      id: session.id,
      date: formattedDate,
      weatherLabel: weatherData.label,
      weatherIcon: weatherData.icon,
      playersCount: 0,
      notBittenName: 'N/A',
    };
  }
  const sortedByCount = [...results].sort((a, b) => a.count - b.count);
  const minCount = sortedByCount[0]?.count ?? 0;
  const notBittenName =
    minCount === 0
      ? sortedByCount.filter(r => r.count === 0).map(r => r.name).join(', ')
      : sortedByCount[0].name; 

  return {
    id: session.id,
    date: formattedDate,
    weatherLabel: weatherData.label,
    weatherIcon: weatherData.icon,
    playersCount,
    notBittenName,
  };
};

interface SessionHistoryCardProps {
    summary: SessionSummary;
    onShare: (summary: SessionSummary) => void;
}

const SessionHistoryCard: React.FC<SessionHistoryCardProps> = ({ summary, onShare }) => {
    return (
        <>
            <View style={styles.cardWrapper}>
                <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
                <View style={styles.sessionContent}>
                    <View style={styles.sessionColumn}>
                        <Text style={styles.label}>Date:</Text>
                        <Text style={styles.valueBlue}>{summary.date}</Text>
                        
                        <Text style={[styles.label, { marginTop: 16 }]}>Number of players:</Text>
                        <Text style={styles.valueBlue}>{summary.playersCount}</Text>
                    </View>

                    <View style={styles.sessionColumnRight}>
                        <Text style={styles.label}>Weather:</Text>
                        <View style={styles.weatherRow}>
                            <Image
                                source={summary.weatherIcon}
                                style={styles.weatherIcon}
                                resizeMode="contain"
                            />
                    
                        </View>

                        <Text style={[styles.label, { marginTop: 16 }]}>
                            Who didn’t get bitten:
                        </Text>
                        <Text style={styles.valueBlue}>{summary.notBittenName}</Text>
                    </View>
                </View>
            </View>
            
            <View style={styles.shareWrapper}>
                <TouchableOpacity
                    style={styles.shareButton}
                    activeOpacity={0.85}
                    onPress={() => onShare(summary)}
                >
                    <Text style={styles.shareText}>Share</Text>
                </TouchableOpacity>
            </View>
        </>
    );
}

const SessionScreen: React.FC<Props> = ({ route, navigation }) => {
  const params =
    (route.params as { results?: SessionResult[]; weather?: WeatherCode } | undefined) ?? {};

  const routeResults: SessionResult[] = params.results ?? [];
  const routeWeather: WeatherCode | undefined = params.weather;
  const [storedSessions, setStoredSessions] = useState<StoredSession[]>([]);
  useEffect(() => {
    const loadSessions = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as StoredSession[];
          setStoredSessions(parsed.reverse()); 
        }
      } catch {
      }
    };
    loadSessions();
  }, []);
  useEffect(() => {
    if (routeResults.length === 0 || !routeWeather) return;
    
    const saveSession = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const prev: StoredSession[] = raw ? (JSON.parse(raw) as StoredSession[]) : [];
        const isDuplicate = prev.some(
            s => s.results.length === routeResults.length && s.weather === routeWeather
        );
        if (isDuplicate) return;

        const newSession: StoredSession = {
          id: Date.now().toString() + '-' + Math.random().toString(36).substring(2, 6), 
          date: new Date().toISOString(),
          weather: routeWeather,
          results: routeResults,
        };

        const updated = [...prev, newSession];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setStoredSessions(updated.reverse()); 
        navigation.setParams({ results: undefined, weather: undefined });

      } catch {
      }
    };

    saveSession();
  }, [routeResults, routeWeather]);
  const historySummaries: SessionSummary[] = useMemo(() => {
    return storedSessions.map(createSummary);
  }, [storedSessions]);

  const hasSessions = historySummaries.length > 0;

  const handleBack = () => {
    navigation.goBack();
  };
  const handleShare = async (summary: SessionSummary) => {
    const msg =
      `Ice Catcher session (Date: ${summary.date})\n` +
      `Weather: ${summary.weatherLabel}\n` +
      `Players: ${summary.playersCount}\n` +
      `Winner (Fewest bites): ${summary.notBittenName}`;

    try {
      await Share.share({ message: msg });
    } catch {
    }
  };

  const renderEmptyCard = () => (
    <View style={styles.cardWrapperEmpty}>
      <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
      <View style={styles.emptyContent}>
        <View style={styles.emptyTextBlock}>
          <Text style={styles.emptyTextLine}>Play at least one</Text>
          <Text style={styles.emptyTextLine}>game!</Text>
          <Text style={[styles.emptyTextLine, { marginTop: 8 }]}>
            Then you will have
          </Text>
          <Text style={styles.emptyTextLine}>session results</Text>
        </View>
        <Image source={ARIA_IMAGE} style={styles.ariaImage} resizeMode="contain" />
      </View>
    </View>
  );

  const renderSessionHistory = () => (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        {historySummaries.map((summary) => (
            <SessionHistoryCard 
                key={summary.id} 
                summary={summary} 
                onShare={handleShare} 
            />
        ))}
    </ScrollView>
  );

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.8}>
            <Image source={BACK_ICON} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Sessions</Text>
          </View>
          <View style={styles.headerRightPlaceholder} />
        </View>

        {hasSessions ? renderSessionHistory() : renderEmptyCard()}
      </View>
    </ImageBackground>
  );
};

export default SessionScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 24,
  },
  scrollContainer: {
    flex: 1,
    marginTop: 12, 
  },
  scrollContent: {
    paddingBottom: 20, 
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  backIcon: {
    width: 32,
    height: 32,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerRightPlaceholder: {
    width: 32,
    height: 32,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1A4BA5',
  },

  cardWrapper: {
    alignSelf: 'center',
    width: CARD_WIDTH,
    aspectRatio: 16 / 9, 
    marginBottom: 16, 
  },
  cardWrapperEmpty: { 
    alignSelf: 'center',
    width: CARD_WIDTH,
    aspectRatio: 16 / 9,
    marginTop: 50,
  },
  cardBg: {
    width: '100%',
    height: '100%',
  },

  emptyContent: {
    position: 'absolute',
    inset: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    transform: [{ translateY: 40 }], 
  },
  emptyTextBlock: {
    flex: 1,
    marginLeft: 20, 
  },
  emptyTextLine: {
    color: '#123352',
    fontSize: 18,
    fontWeight: '600',
  },
  ariaImage: {
    width: 120,
    height: '80%',
    marginLeft: 12,
  },

  sessionContent: {
    position: 'absolute',
    inset: 0,
    flexDirection: 'row',
    paddingHorizontal: 26,
    paddingVertical: 26,
    marginLeft: 20,
    transform: [{ translateY: 30 }], 
  },
  sessionColumn: {
    flex: 1,
  },
  sessionColumnRight: {
    flex: 1,
    alignItems: 'flex-start',
  },
  label: {
    fontSize: 14,
    color: '#123352',
    fontWeight: '600',
    marginBottom: 4,
  },
  valueBlue: {
    fontSize: 16,
    color: '#1A4BA5',
    fontWeight: '800',
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start', 
  },
  weatherIcon: {
    width: 32,
    height: 32,
    marginRight: 8, 
  },

  shareWrapper: {
    alignItems: 'center',
    marginTop: -8, 
    marginBottom: 20, 
  },
  shareButton: {
    width: CARD_WIDTH * 0.6,
    height: 48,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4AB0FF',
  },
  shareText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});