import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, WeatherType } from '../navigation/types'; 

type Props = NativeStackScreenProps<RootStackParamList, 'Spin'>;

const BG_IMAGE = require('../assets/background.png');
const WHEEL_BASE = require('../assets/spin_wheel.png');

const RESULT_SUN = require('../assets/spin_sun.png');
const RESULT_SNOW = require('../assets/spin_snow.png');
const RESULT_RAIN = require('../assets/spin_cloud.png');

const TEXT_CARD_BG = require('../assets/onb_text_bg.png');

const { width } = Dimensions.get('window');

type Weather = WeatherType;

const SECTORS: { weather: Weather; angle: number }[] = [
  { weather: 'snowy', angle: 0 },   
  { weather: 'rainy', angle: 120 }, 
  { weather: 'sunny', angle: 240 },  
];

const SpinScreen: React.FC<Props> = ({ navigation }) => {
  const rotation = useRef(new Animated.Value(0)).current;
  const [spinning, setSpinning] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);
  const [weather, setWeather] = useState<Weather | null>(null);

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 360],
    outputRange: ['0deg', '360deg'],
  });

  const handleTwirl = () => {
    if (spinning) return;

    rotation.setValue(0);
    setSpinning(true);

    const index = Math.floor(Math.random() * SECTORS.length);
    const sector = SECTORS[index];
    setWeather(sector.weather); 

    const turns = 5; 

    const targetAngle = 360 - sector.angle;

    const finalAngle = (turns * 360) + targetAngle;

    Animated.timing(rotation, {
      toValue: finalAngle,
      duration: 3500, 
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setSpinning(false);
      setStep(2); 
    });
  };

  const handleResultTwirl = () => {
    if (weather) {
      navigation.replace('Home', { weather: weather });
    } else {
        navigation.replace('Home'); 
    }
  };

  const getResultImage = () => {
    if (weather === 'sunny') return RESULT_SUN;
    if (weather === 'snowy') return RESULT_SNOW;
    if (weather === 'rainy') return RESULT_RAIN;
    return RESULT_SUN; 
  };

  const renderWheelPage = () => (
    <>
      <View style={styles.wheelWrapper}>
        <View style={styles.pointer} />
        <Animated.View
          style={[styles.wheelContainer, { transform: [{ rotate: rotateInterpolate }] }]}
        >
          <Image source={WHEEL_BASE} style={styles.wheelImage} resizeMode="contain" />
        </Animated.View>
      </View>

      <View style={styles.bottomSection}>
        <View style={styles.textCardWrapper}>
          <Image source={TEXT_CARD_BG} style={styles.textCardImage} resizeMode="stretch" />
          <View style={styles.textOverlay}>
            <Text style={styles.text}>
              It&apos;s time to choose the weather for today&apos;s fishing!
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, spinning && styles.buttonDisabled]}
          onPress={handleTwirl}
          activeOpacity={0.85}
          disabled={spinning}
        >
          <Text style={styles.buttonText}>Twirl</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderResultPage = () => (
    <>
      <View style={styles.resultTop}>
        <Text style={styles.resultTitle}>Today&apos;s weather:</Text>
        <View style={styles.resultCard}>
          <Image source={getResultImage()} style={styles.resultImage} />
        </View>
      </View>

      <View style={styles.bottomSection}>
        <TouchableOpacity style={styles.button} onPress={handleResultTwirl} activeOpacity={0.85}>
          <Text style={styles.buttonText}>Start fishing!</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.container}>
        {step === 1 ? renderWheelPage() : renderResultPage()}
      </View>
    </ImageBackground>
  );
};

export default SpinScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wheelWrapper: {
    alignItems: 'center',
    marginTop: 10,
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#ffffff',
    marginBottom: -10,
    zIndex: 2,
  },
  wheelContainer: {
    width: width * 0.7,
    height: width * 0.7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelImage: {
    width: '100%',
    height: '100%',
  },
  bottomSection: {
    width: '100%',
    alignItems: 'center',
  },
  textCardWrapper: {
    width: Math.min(348, width - 48),
    height: 180,
    maxWidth: '100%',
    marginBottom: 24,
  },
  textCardImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  textOverlay: {
    position: 'absolute',
    top: 24,
    left: 24,
    right: 24,
    bottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#123352',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 60,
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
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resultTop: {
    alignItems: 'center',
    marginTop: 10,
  },
  resultTitle: {
    color: '#1A4BA5',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  resultCard: {
    width: Math.min(340, width - 40),
    aspectRatio: 3 / 4,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#ffffff',
    backgroundColor: '#6BAFF5',
  },
  resultImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain', 
  },
});