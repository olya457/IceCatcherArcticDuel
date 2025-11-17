import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ImageBackground,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

const BG_IMAGE = require('../assets/background.png');
const SNOWFLAKES_COUNT = 40;
const { width, height } = Dimensions.get('window');

const LoaderScreen: React.FC<Props> = ({ navigation }) => {
  const snowTranslations = useRef(
    Array.from({ length: SNOWFLAKES_COUNT }, () => new Animated.Value(0))
  ).current;

  const snowPositionsX = useRef(
    Array.from({ length: SNOWFLAKES_COUNT }, () => Math.random() * width)
  ).current;

  const snowSizes = useRef(
    Array.from({ length: SNOWFLAKES_COUNT }, () => 4 + Math.random() * 6)
  ).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation]);

  useEffect(() => {
    snowTranslations.forEach((anim, index) => {
      const duration = 4000 + Math.random() * 4000; 
      const delay = Math.random() * 1000;         

      const loopAnimation = () => {
        anim.setValue(-50); 
        Animated.timing(anim, {
          toValue: height + 50, 
          duration,
          delay,
          easing: Easing.linear,
          useNativeDriver: true,
        }).start(() => {
          loopAnimation(); 
        });
      };

      loopAnimation();
    });
  }, [snowTranslations]);

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.snowContainer} pointerEvents="none">
        {snowTranslations.map((anim, index) => {
          const size = snowSizes[index];
          const translateY = anim;
          const translateX = snowPositionsX[index];

          return (
            <Animated.View
              key={index}
              style={[
                styles.snowflake,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  transform: [
                    { translateX },
                    { translateY },
                  ],
                },
              ]}
            />
          );
        })}
      </View>

      <View style={styles.centerContent}>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text style={styles.text}>Loading...</Text>
      </View>
    </ImageBackground>
  );
};

export default LoaderScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#fff',
    marginTop: 16,
    fontSize: 18,
    fontWeight: '600',
  },
  snowContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  snowflake: {
    position: 'absolute',
    backgroundColor: '#ffffffaa', 
  },
});
