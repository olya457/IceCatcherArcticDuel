import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Dimensions,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../navigation/types';
import Music from '../native/Music';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

const BG_IMAGE = require('../assets/background.png');
const TEXT_CARD_BG = require('../assets/onb_text_bg.png');
const BACK_ICON = require('../assets/back.png');

const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(380, width - 32);

const SESSIONS_STORAGE_KEY = 'ICE_CATCHER_SESSIONS';
const MUSIC_KEY = 'ICE_CATCHER_MUSIC_ON';
const SFX_KEY = 'ICE_CATCHER_SFX_ON';

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const [musicOn, setMusicOn] = useState<boolean>(true);
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const musicValue = await AsyncStorage.getItem(MUSIC_KEY);
        const sfxValue = await AsyncStorage.getItem(SFX_KEY);

        const musicEnabled =
          musicValue === null ? true : musicValue === 'true';
        const sfxEnabled = sfxValue === null ? true : sfxValue === 'true';

        setMusicOn(musicEnabled);
        setSfxOn(sfxEnabled);
        await Music.setEnabled(musicEnabled);
      } catch {
      }
    };
    loadSettings();
  }, []);

  const handleToggleMusic = async (value: boolean) => {
    setMusicOn(value);
    Music.setEnabled(value).catch(() => {});
    try {
      await AsyncStorage.setItem(MUSIC_KEY, String(value));
    } catch {
    }
  };

  const handleToggleSfx = async (value: boolean) => {
    setSfxOn(value);
    try {
      await AsyncStorage.setItem(SFX_KEY, String(value));
    } catch {
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleDeleteSessions = () => {
    Alert.alert(
      'Delete session records',
      'Are you sure you want to delete all saved session results?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem(SESSIONS_STORAGE_KEY);
              Alert.alert('Done', 'All session records have been deleted.');
            } catch {
              Alert.alert('Error', 'Something went wrong. Please try again.');
            }
          },
        },
      ],
    );
  };

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.8}>
            <Image source={BACK_ICON} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>

          <View style={styles.headerRightPlaceholder} />
        </View>
        <View style={styles.cardWrapper}>
          <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
          <View style={styles.cardContent}>
            <View style={styles.row}>
              <Text style={styles.label}>Music:</Text>
              <Switch
                value={musicOn}
                onValueChange={handleToggleMusic}
                trackColor={{ false: '#E1E6EE', true: '#4AB0FF' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={[styles.row, { marginTop: 18 }]}>
              <Text style={styles.label}>Interface sound:</Text>
              <Switch
                value={sfxOn}
                onValueChange={handleToggleSfx}
                trackColor={{ false: '#E1E6EE', true: '#4AB0FF' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </View>
        <View style={[styles.cardWrapper, { marginTop: 32 }]}>
          <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
          <View style={styles.cardContent}>
            <Text style={styles.deleteTitle}>Delete session records</Text>

            <View style={styles.deleteButtonWrapper}>
              <TouchableOpacity
                style={styles.deleteButton}
                activeOpacity={0.85}
                onPress={handleDeleteSessions}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 24,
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
    marginBottom: 4,
  },
  cardBg: {
    width: '100%',
    height: '100%',
  },
  cardContent: {
    position: 'absolute',
    inset: 0,
    transform: [{ translateX: 20 }, { translateY: 20 }],
    paddingHorizontal: 46,
    paddingTop: 22,
    paddingBottom: 20,
    justifyContent: 'center',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#123352',
  },

  deleteTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#123352',
    textAlign: 'center',
    marginBottom: 18,
    marginTop: 8,
  },
  deleteButtonWrapper: {
    alignItems: 'center',
  },
  deleteButton: {
    width: CARD_WIDTH * 0.6,
    height: 52,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    borderWidth: 2,
    borderColor: '#4AB0FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});