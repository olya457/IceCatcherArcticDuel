import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Dimensions,
  Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const BG_IMAGE = require('../assets/background.png');
const ONB_1_TOP = require('../assets/onb1_top.png');
const ONB_2_TOP = require('../assets/onb2_top.png');
const ONB_3_TOP = require('../assets/onb3_top.png');
const ONB_4_TOP = require('../assets/onb4_top.png');
const TEXT_CARD_BG = require('../assets/onb_text_bg.png');

const { width } = Dimensions.get('window');

type OnboardingPage = {
  id: number;
  topImage: any;
  text: string;
  buttonLabel: string;
};

const PAGES: OnboardingPage[] = [
  {
    id: 1,
    topImage: ONB_1_TOP,
    text: "Hello, I'm Aria, your guide through the icy expanses.\nIt's simple here — choose the weather, add players, and let's start the game.",
    buttonLabel: 'CONTINUE',
  },
  {
    id: 2,
    topImage: ONB_2_TOP,
    text: 'Rotate the ice wheel to determine the conditions — clear, snowy, or rainy. The weather only affects the atmosphere, not the results.',
    buttonLabel: 'OKAY',
  },
  {
    id: 3,
    topImage: ONB_3_TOP,
    text: 'Each player has a fishing rod. If someone bites, a task will appear. Complete it, and if there is no bite at all, you win the round.',
    buttonLabel: 'NEXT',
  },
  {
    id: 4,
    topImage: ONB_4_TOP,
    text: "Save the session and see who was the calmest fisherman today. Ready? Let's start fishing for icy adventures!",
    buttonLabel: 'START NOW',
  },
];

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const page = PAGES[step];
  const isFirst = page.id === 1;

  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 350,
      useNativeDriver: true,
    }).start();
  }, [step, anim]);

  const handleNext = () => {
    if (step < PAGES.length - 1) {
      setStep(prev => prev + 1);
    } else {
      navigation.navigate('Spin');
    }
  };

  const translateYTop = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [20, 0],
  });

  const translateYBottom = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [30, 0],
  });

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.content}>
        <Animated.View
          style={[
            styles.stackContainer,
            { opacity: anim, transform: [{ translateY: translateYTop }] },
          ]}
        >
          <View style={styles.topImageContainer}>
            <Image source={page.topImage} style={styles.topImage} resizeMode="contain" />
          </View>

          <Animated.View
            style={[
              styles.textAndButtonContainer,
              isFirst && styles.textAndButtonContainerFirst,
              { opacity: anim, transform: [{ translateY: translateYBottom }] },
            ]}
          >
            <View style={styles.textCardWrapper}>
              <Image source={TEXT_CARD_BG} style={styles.textCardImage} resizeMode="stretch" />
              <View style={styles.textOverlay}>
                <Text style={styles.text}>{page.text}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.button} onPress={handleNext} activeOpacity={0.8}>
              <Text style={styles.buttonText}>{page.buttonLabel}</Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </View>
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  stackContainer: {
    width: '100%',
    alignItems: 'center',
  },
  topImageContainer: {
    width: '100%',
    alignItems: 'center',
    zIndex: 1,
  },
  topImage: {
    width: width * 0.7,
    height: 280,
  },
  textAndButtonContainer: {
    width: '100%',
    alignItems: 'center',
    zIndex: 2,
    marginTop: 0,
  },
  textAndButtonContainerFirst: {
    marginTop: -60,
  },
  textCardWrapper: {
    width: Math.min(348, width - 48),
    height: 220,
    maxWidth: '100%',
    marginBottom: 20,
  },
  textCardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  textOverlay: {
    position: 'absolute',
    top: 32,
    left: 24,
    right: 24,
    bottom: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#123352',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 52,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    borderWidth: 2,
    borderColor: '#4AB0FF',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
