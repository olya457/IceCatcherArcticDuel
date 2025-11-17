export type WeatherType = 'sunny' | 'rainy' | 'snowy';

export type RootStackParamList = {
  Loader: undefined;
  Onboarding: undefined;
  Spin: undefined;

  Home:
    | {
        weather?: WeatherType;
      }
    | undefined;

  AddPlayers:
    | {
        bgImage?: number;
        weather?: WeatherType;
      }
    | undefined;

  StartGame:
    | {
        players?: string[];
        bgImage?: number;
        weather?: WeatherType;
      }
    | undefined;

  Session:
    | {
        results: { name: string; count: number }[];
        weather?: WeatherType;
      }
    | undefined;

  Settings: undefined;
  Information: undefined;
};
