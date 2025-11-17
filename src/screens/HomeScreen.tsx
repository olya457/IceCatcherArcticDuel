import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Dimensions,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRoute, RouteProp } from '@react-navigation/native'; 
import { RootStackParamList } from '../navigation/types'; 
import { SnowOverlay, RainOverlay } from '../components/WeatherEffects'; 

type HomeRouteProp = RouteProp<RootStackParamList, 'Home'>;
type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const BG_IMAGE = require('../assets/background.png');
const HOME_LOGO = require('../assets/logo.png');

const { width } = Dimensions.get('window');

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const route = useRoute<HomeRouteProp>();
  const weather = route.params?.weather; 

  const renderWeatherOverlay = () => {
    if (weather === 'snowy') {
      return <SnowOverlay />;
    }
    if (weather === 'rainy') {
      return <RainOverlay />;
    }
    return null;
  };

  return (
    <ImageBackground source={BG_IMAGE} style={styles.background} resizeMode="cover">
      <View style={styles.weatherOverlayContainer}>
        {renderWeatherOverlay()}
      </View>
      
      <View style={styles.container}>
        <Image source={HOME_LOGO} style={styles.logo} resizeMode="contain" />

        <View style={styles.buttonsBlock}>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('AddPlayers', { weather: weather })}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>START GAME</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Session')}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>Sessions</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.navigate('Information')}
            activeOpacity={0.85}
          >
            <Text style={styles.buttonText}>Information</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
};

export default HomeScreen;

const BUTTON_WIDTH = Math.min(260, width - 80);

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  weatherOverlayContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 2, 
  },
  logo: {
    width: BUTTON_WIDTH + 40,
    height: 220,
    marginBottom: 32,
  },
  buttonsBlock: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  button: {
    width: BUTTON_WIDTH,
    paddingVertical: 14,
    borderRadius: 999,
    backgroundColor: '#2D7BFF',
    borderWidth: 2,
    borderColor: '#1449C5',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});