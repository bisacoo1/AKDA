import { Image, type ImageStyle, type StyleProp } from 'react-native';

type AppLogoProps = {
  size: number;
  style?: StyleProp<ImageStyle>;
};

export function AppLogo({ size, style }: AppLogoProps) {
  return (
    <Image
      source={require('../../assets/akda-logo.png')}
      style={[{ width: size, height: size, resizeMode: 'contain' }, style]}
      accessibilityLabel="AKDA logo"
    />
  );
}
