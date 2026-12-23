import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from './AnimatedPressable';
import { AppLogo } from './AppLogo';
import { colors, spacing } from '../theme';
import { useApp } from '../context/AppProvider';

export function NicknamePrompt() {
  const { isReady, profile, updateNickname } = useApp();
  const [nickname, setNickname] = useState('');
  const [validationMessage, setValidationMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const insets = useSafeAreaInsets();
  const visible = isReady && profile !== null && !profile.nickname;

  async function handleContinue() {
    const cleanNickname = nickname.trim();
    if (!cleanNickname) {
      setValidationMessage('Add a nickname to get started.');
      return;
    }

    try {
      await updateNickname(cleanNickname);
    } catch (error) {
      console.error('Unable to save the AKDA nickname on this device.', error);
      setSaveError('We couldn’t save that just now. Please try again.');
    }
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => undefined}
    >
      <KeyboardAvoidingView
        style={[styles.backdrop, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.lg }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.card}>
          <View style={styles.mark}>
            <AppLogo size={38} />
          </View>
          <Text style={styles.eyebrow}>WELCOME TO AKDA</Text>
          <Text style={styles.title}>Enter a nickname</Text>
          <Text style={styles.subtitle}>
            No account needed, just drop a nickname so we can personalize your experience.
          </Text>

          <Text style={styles.label}>What should we call you?</Text>
          <TextInput
            value={nickname}
            onChangeText={(value) => {
              setNickname(value);
              if (value.trim()) setValidationMessage('');
            }}
            placeholder="e.g. Wen, Bogs, Jen"
            placeholderTextColor={colors.muted}
            style={styles.input}
            maxLength={32}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={() => void handleContinue()}
            accessibilityLabel="Nickname"
            accessibilityHint="Enter the nickname AKDA should use to personalize your experience."
          />
          {validationMessage ? <Text style={styles.error}>{validationMessage}</Text> : null}
          {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
          <AnimatedPressable
            onPress={() => void handleContinue()}
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Let’s go</Text>
          </AnimatedPressable>
          <Text style={styles.privacyNote}>Your writing stays on this device until cloud sync is set up.</Text>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(41, 40, 50, 0.38)',
  },
  card: {
    padding: spacing.lg,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  mark: {
    width: 48,
    height: 48,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    color: colors.purple,
    fontSize: 11,
    letterSpacing: 1.5,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  title: {
    color: colors.ink,
    fontSize: 27,
    lineHeight: 35,
    marginTop: spacing.sm,
    fontFamily: 'Manrope_700Bold',
  },
  subtitle: {
    color: colors.secondaryInk,
    fontSize: 15,
    lineHeight: 23,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  label: {
    color: colors.ink,
    fontSize: 13,
    marginBottom: spacing.sm,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    paddingHorizontal: spacing.md,
    color: colors.ink,
    backgroundColor: colors.ivory,
    fontSize: Platform.OS === 'web' ? 16 : 15,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  error: {
    color: colors.error,
    marginTop: spacing.xs,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  button: {
    minHeight: 54,
    borderRadius: 16,
    marginTop: spacing.md,
    backgroundColor: colors.purple,
    backgroundImage: colors.accentGradient,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    backgroundColor: colors.purpleDark,
  },
  buttonText: {
    color: colors.white,
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  privacyNote: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});
