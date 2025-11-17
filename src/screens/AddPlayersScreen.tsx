import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  TextInput,
  FlatList,
  Dimensions,
  Image,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, WeatherType } from '../navigation/types'; 

type Props = NativeStackScreenProps<RootStackParamList, 'AddPlayers'>;

const BG_IMAGE = require('../assets/background.png');
const BACK_ICON = require('../assets/back.png');

const { width } = Dimensions.get('window');
const MAX_PLAYERS = 5;

type PlayerData = {
  id: string; 
  name: string; 
};

const AddPlayersScreen: React.FC<Props> = ({ navigation, route }) => {
  const bgImage = route.params?.bgImage; 
  const weather: WeatherType | undefined = route.params?.weather;

  const backgroundSource = bgImage ?? BG_IMAGE;
  const generateNewPlayer = (index: number): PlayerData => ({
    id: `player-${index + 1}-${Date.now()}`,
    name: '', 
  });

  const [players, setPlayers] = useState<PlayerData[]>([
    generateNewPlayer(0) 
  ]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleAddPlayer = (index: number) => {
    if (players.length >= MAX_PLAYERS) return;
    
    const newPlayer = generateNewPlayer(players.length);
    const newPlayers = [...players];
    newPlayers.splice(index + 1, 0, newPlayer);
    setPlayers(newPlayers);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length === 1) return;
    const newPlayers = [...players];
    newPlayers.splice(index, 1);
    setPlayers(newPlayers);
  };

  const handleChangeName = (index: number, value: string) => {
    const newPlayers = [...players];
    newPlayers[index] = { ...newPlayers[index], name: value };
    setPlayers(newPlayers);
  };

  const handleStartGame = () => {
    const cleanedPlayers = players.map(p => p.name.trim()).filter(Boolean);
    if (cleanedPlayers.length === 0) {
        const defaultPlayers = players.map((_, index) => `Player ${index + 1}`);
        
        navigation.navigate('StartGame', {
            players: defaultPlayers,
            bgImage,
            weather,
        });
        return;
    }
    
    navigation.navigate('StartGame', {
      players: cleanedPlayers,
      bgImage,
      weather,
    });
  };

  const renderPlayerRow = ({
    item,
    index,
  }: {
    item: PlayerData;
    index: number;
  }) => (
    <View style={styles.playerRow}>
      <View style={styles.playerCard}>
        <TextInput
          value={item.name} 
          onChangeText={text => handleChangeName(index, text)}
          placeholder={`Player ${index + 1}`} 
          placeholderTextColor="#d0e2ff"
          style={styles.playerName}
        />
      </View>

      <TouchableOpacity
        style={[
          styles.smallButton,
          players.length >= MAX_PLAYERS && { opacity: 0.4 },
        ]}
        onPress={() => handleAddPlayer(index)}
        disabled={players.length >= MAX_PLAYERS}
        activeOpacity={0.8}
      >
        <Text style={styles.smallButtonText}>+</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.smallButton,
          players.length === 1 && { opacity: 0.4 },
        ]}
        onPress={() => handleRemovePlayer(index)}
        disabled={players.length === 1}
        activeOpacity={0.8}
      >
        <Text style={styles.smallButtonText}>−</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ImageBackground
      source={backgroundSource}
      style={styles.background}
      resizeMode="cover"
      blurRadius={6}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} activeOpacity={0.8}>
            <Image source={BACK_ICON} style={styles.backIcon} resizeMode="contain" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add players</Text>
          <Text style={styles.headerSubtitle}>(max {MAX_PLAYERS})</Text>
        </View>

        <FlatList
          data={players}
          keyExtractor={(item) => item.id} 
          renderItem={renderPlayerRow}
          style={styles.list}
          contentContainerStyle={{ paddingBottom: 24 }}
        />

        <View style={styles.bottomArea}>
          <TouchableOpacity
            style={[
              styles.startButton,
              players.length < 1 && { opacity: 0.6 },
            ]}
            onPress={handleStartGame}
            activeOpacity={0.85}
          >
            <Text style={styles.startButtonText}>START GAME</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
};

export default AddPlayersScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    justifyContent: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  backIcon: {
    width: 32,
    height: 32,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A4BA5',
  },
  headerSubtitle: {
    marginLeft: 8,
    fontSize: 14,
    color: '#4B7AD3',
  },
  list: {
    flex: 1,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  playerCard: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#0C4CB8',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginRight: 10,
  },
  playerName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  smallButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#3F7FFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  smallButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  bottomArea: {
    width: '100%',
    alignItems: 'center',
    marginTop: 12,
  },
  startButton: {
    width: width * 0.7,
    height: 64,
    borderRadius: 24,
    backgroundColor: '#2D7BFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 1,
  },
});