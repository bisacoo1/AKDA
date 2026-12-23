import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { XIcon } from 'phosphor-react-native';

import { colors, spacing } from '../theme';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
};

let capturedInstallPrompt: InstallPromptEvent | null = null;

if (Platform.OS === 'web' && typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    capturedInstallPrompt = event as InstallPromptEvent;
  });
}

function isAppInstalled() {
  return window.matchMedia('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function InstallAppPrompt() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(() => capturedInstallPrompt);
  const [isInstalled, setIsInstalled] = useState(
    () => Platform.OS === 'web' && typeof window !== 'undefined' && isAppInstalled(),
  );
  const [isDismissed, setIsDismissed] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [installError, setInstallError] = useState('');
  const [hasUpdate, setHasUpdate] = useState(false);
  const currentVersion = useRef<string | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');
    const handleDisplayModeChange = () => setIsInstalled(isAppInstalled());
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    standaloneQuery.addEventListener('change', handleDisplayModeChange);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      standaloneQuery.removeEventListener('change', handleDisplayModeChange);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web' || process.env.NODE_ENV !== 'production') return;

    async function checkForUpdate() {
      try {
        const response = await fetch('/build-version.json', { cache: 'no-store' });
        if (!response.ok) throw new Error(`Build version check failed with HTTP ${response.status}.`);
        const payload: unknown = await response.json();
        if (
          typeof payload !== 'object'
          || payload === null
          || !('version' in payload)
          || typeof payload.version !== 'string'
        ) {
          throw new Error('The build version response was invalid.');
        }

        if (currentVersion.current === null) currentVersion.current = payload.version;
        else if (currentVersion.current !== payload.version) setHasUpdate(true);
      } catch (error) {
        console.error('Unable to check for AKDA updates.', error);
      }
    }

    const updateInterval = window.setInterval(() => void checkForUpdate(), 180_000);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void checkForUpdate();
    };
    void checkForUpdate();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(updateInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      setShowInstructions((current) => !current);
      return;
    }

    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      setInstallPrompt(null);
      capturedInstallPrompt = null;
      if (choice.outcome === 'accepted') setIsInstalled(true);
      else setShowInstructions(true);
    } catch (error) {
      console.error('Unable to open the AKDA install prompt.', error);
      setInstallError('Your browser couldn’t open the install prompt. Use the browser menu instead.');
      setShowInstructions(true);
    }
  }

  if (Platform.OS !== 'web') return null;

  const isAppleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  return (
    <View>
      {hasUpdate ? (
        <View style={styles.updateBanner}>
          <View style={styles.content}>
            <View style={styles.message}>
              <Text style={styles.title}>A new AKDA update is ready</Text>
              <Text style={styles.subtitle}>Reload to use the latest version.</Text>
            </View>
            <Pressable
              onPress={() => window.location.reload()}
              accessibilityRole="button"
              accessibilityLabel="Update AKDA now"
              style={({ pressed }) => [styles.installButton, pressed && styles.pressed]}
            >
              <Text style={styles.installButtonText}>Update</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      {!isInstalled && !isDismissed ? (
        <View style={styles.banner}>
          <View style={styles.content}>
            <View style={styles.message}>
              <Text style={styles.title}>Keep AKDA close</Text>
              <Text style={styles.subtitle}>Install the app for quick access.</Text>
              {showInstructions ? (
                <Text style={styles.instructions} accessibilityRole="text">
                  {installError || (isAppleMobile
                    ? 'Tap Share in Safari, then choose “Add to Home Screen”.'
                    : 'Open your browser menu and choose “Install app” or “Add to Home screen”.')}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={() => void installApp()}
              accessibilityRole="button"
              accessibilityLabel={showInstructions ? 'Show app installation instructions' : 'Install AKDA'}
              style={({ pressed }) => [styles.installButton, pressed && styles.pressed]}
            >
              <Text style={styles.installButtonText}>Install app</Text>
            </Pressable>
            <Pressable
              onPress={() => setIsDismissed(true)}
              accessibilityRole="button"
              accessibilityLabel="Dismiss app installation banner"
              hitSlop={8}
              style={styles.closeButton}
            >
              <XIcon size={18} color={colors.muted} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
    backgroundColor: 'rgba(255,255,255,0.96)',
  },
  updateBanner: {
    width: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
    backgroundColor: colors.sage,
  },
  content: {
    width: '100%',
    maxWidth: 760,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    gap: spacing.sm,
  },
  message: { flex: 1 },
  title: {
    color: colors.ink,
    fontSize: 13,
    fontFamily: 'Manrope_700Bold',
  },
  subtitle: {
    color: colors.secondaryInk,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  instructions: {
    color: colors.secondaryInk,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  installButton: {
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 14,
    backgroundColor: colors.lilac,
  },
  installButtonText: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  closeButton: {
    width: 36,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.78 },
});
