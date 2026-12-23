import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Manrope_700Bold } from '@expo-google-fonts/manrope';
import { ActivityIndicator, ImageBackground, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { NicknamePrompt } from '../components/NicknamePrompt';
import { InstallAppPrompt } from '../components/InstallAppPrompt';
import { AppProvider, useApp } from '../context/AppProvider';
import { colors } from '../theme';

function AppShell() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    Manrope_700Bold,
  });
  const { isReady, error } = useApp();

  if ((!fontsLoaded && !fontError) || !isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.purple} />
      </View>
    );
  }

  return (
    <ImageBackground
      source={require('../../assets/serene-mint-wave.png')}
      resizeMode="cover"
      style={styles.appShell}
      imageStyle={styles.backgroundImage}
      accessibilityElementsHidden
      importantForAccessibility="no"
    >
      <StatusBar style="dark" />
      {error ? (
        <View style={styles.errorBanner} accessibilityRole="alert">
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
      <InstallAppPrompt />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: 'transparent' } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="editor" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="my-essays" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="lesson/[lessonId]" options={{ animation: 'slide_from_right' }} />
      </Stack>
      <NicknamePrompt />
    </ImageBackground>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  appShell: { flex: 1 },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  errorBanner: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FCE9E9',
  },
  errorText: {
    color: colors.error,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
});
