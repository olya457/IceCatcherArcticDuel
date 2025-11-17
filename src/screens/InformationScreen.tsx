import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Dimensions,
  Share,
  ScrollView,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Information'>;

const BG_IMAGE = require('../assets/background.png');
const TEXT_CARD_BG = require('../assets/onb_text_bg.png');
const BACK_ICON = require('../assets/back.png');

const { width } = Dimensions.get('window');
const CARD_WIDTH = Math.min(380, width - 32);

const ABOUT_TEXT =
  'Ice Catcher: Arctic Duel is a winter game for a company, where everything is decided by the bite.\n\n' +
  'Choose the weather, add players and wait – whoever gets the bite, completes the task.\n\n' +
  'The game is designed for laughter, emotions and memorable icy adventures. ' +
  'Works completely offline, without accounts and advertising.';

const RULES_TEXT =
  'Choose the weather - clear, snowy or rainy.\n' +
  'Add up to 5 players.\n' +
  'Start the game - at a random moment someone will "take a bite".\n' +
  'The player who got bitten receives a task from Aria.\n' +
  'After completing the task, the game continues for up to 10 rounds.\n' +
  'The one who has not gotten bitten even once wins - the calmest fisherman!';

const InformationScreen: React.FC<Props> = ({ navigation }) => {
  const [tab, setTab] = useState<'about' | 'rules'>('about');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleShareAbout = async () => {
    try {
      await Share.share({
        message: 'ABOUT THE APP\n\n' + ABOUT_TEXT,
      });
    } catch {
    }
  };

  const handleShareRules = async () => {
    try {
      await Share.share({
        message: 'GAME RULES\n\n' + RULES_TEXT,
      });
    } catch {
    }
  };

  const renderAbout = () => (
    <>
      <View style={styles.cardWrapper}>
        <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
        <View style={styles.cardContent}>
          <Text style={styles.blockTitle}>ABOUT THE APP</Text>

          <Text style={[styles.blockText, styles.blockTextAbout]}>
            {ABOUT_TEXT}
          </Text>

          <View style={[styles.shareWrapper, styles.shareWrapperAbout]}>
            <TouchableOpacity
              style={styles.shareButton}
              activeOpacity={0.85}
              onPress={handleShareAbout}
            >
              <Text style={styles.shareText}>SHARE</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.bottomButtonWrapper}>
        <TouchableOpacity
          style={styles.bottomNavButton}
          activeOpacity={0.85}
          onPress={() => setTab('rules')}
        >
          <Text style={styles.bottomNavButtonText}>GAME RULES</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderRules = () => (
    <View style={styles.cardWrapper}>
      <Image source={TEXT_CARD_BG} style={styles.cardBg} resizeMode="stretch" />
      <View style={styles.cardContent}>
        <Text style={styles.blockTitle}>GAME RULES</Text>

        <Text style={styles.blockText}>{RULES_TEXT}</Text>

        <View style={styles.shareWrapper}>
          <TouchableOpacity
            style={styles.shareButton}
            activeOpacity={0.85}
            onPress={handleShareRules}
          >
            <Text style={styles.shareText}>SHARE RULES</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.8}>
            <Image source={BACK_ICON} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>

          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Information</Text>
          </View>

          <View style={styles.headerRightPlaceholder} />
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {tab === 'about' ? renderAbout() : renderRules()}
        </ScrollView>
      </View>
    </ImageBackground>
  );
};

export default InformationScreen;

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

  scroll: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 24,
  },

  cardWrapper: {
    width: CARD_WIDTH,
    aspectRatio: 3 / 4,
  },
  cardBg: {
    width: '100%',
    height: '100%',
  },
  cardContent: {
    position: 'absolute',
    inset: 0,
    paddingHorizontal: 46, 
    paddingTop: 26,
    paddingBottom: 20,
  },
  blockTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1A4BA5',
    marginBottom: 12,
    textAlign: 'center', 
  },
  blockText: {
    fontSize: 15,
    lineHeight: 21,
    color: '#123352',
    fontWeight: '500',
  },

  blockTextAbout: {
    marginTop: 20,
  },

  shareWrapper: {
    alignItems: 'center',
    marginTop: 16,
  },
  shareWrapperAbout: {
    marginTop: 40,
  },
  shareButton: {
    width: CARD_WIDTH * 0.6,
    height: 52,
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
  bottomButtonWrapper: {
    marginTop: 24,
    width: CARD_WIDTH,
  },
  bottomNavButton: {
    height: 52,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#4AB0FF',
  },
  bottomNavButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
