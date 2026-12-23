import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SparkleIcon, XIcon } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AnimatedPressable } from './AnimatedPressable';
import { requestWritingHelp, type WritingAction } from '../lib/writingAssistant';
import { colors, spacing } from '../theme';

type Props = {
  action: WritingAction | null;
  visible: boolean;
  initialText?: string;
  onClose: () => void;
  onUseResult: (result: string) => void;
};

const actionLabels: Record<WritingAction, string> = {
  'essay-maker': 'Essay maker',
  enhance: 'Essay enhancer',
  grammar: 'Grammar check',
  translate: 'Translate',
};

const actionHints: Record<WritingAction, string> = {
  'essay-maker': 'What would you like your essay to explore?',
  enhance: 'Paste the writing you’d like to polish.',
  grammar: 'Paste the writing you’d like to check.',
  translate: 'Paste the writing you’d like to translate.',
};

export function WritingAssistantSheet({
  action,
  visible,
  initialText = '',
  onClose,
  onUseResult,
}: Props) {
  const [text, setText] = useState(initialText);
  const [targetLanguage, setTargetLanguage] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const insets = useSafeAreaInsets();

  async function runAssistant() {
    if (!action) return;
    if (!text.trim()) {
      setError(action === 'essay-maker' ? 'Add a topic to get started.' : 'Add some text to continue.');
      return;
    }
    if (action === 'translate' && !targetLanguage.trim()) {
      setError('Tell us which language to translate into.');
      return;
    }

    setError('');
    setIsRunning(true);
    try {
      const response = await requestWritingHelp({
        action,
        text: text.trim(),
        ...(action === 'translate' ? { targetLanguage: targetLanguage.trim() } : {}),
      });
      setResult(response);
    } catch (requestError) {
      console.error('AKDA Gemini writing request failed.', requestError);
      setError(requestError instanceof Error ? requestError.message : 'We couldn’t complete that request.');
    } finally {
      setIsRunning(false);
    }
  }

  const title = action ? actionLabels[action] : 'Writing assistant';
  const characterLimit = action === 'essay-maker' ? 2000 : 12000;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[styles.backdrop, { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md }]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.heading}>
              <View style={styles.sparkle}>
                <SparkleIcon size={18} color={colors.purple} weight="regular" />
              </View>
              <View>
                <Text style={styles.eyebrow}>AKDA + GEMINI</Text>
                <Text style={styles.title}>{title}</Text>
              </View>
            </View>
            <AnimatedPressable
              onPress={onClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel="Close writing assistant"
            >
              <XIcon size={20} color={colors.ink} />
            </AnimatedPressable>
          </View>

          {result ? (
            <>
              <Text style={styles.resultLabel}>YOUR RESULT</Text>
              <ScrollView style={styles.resultBox} contentContainerStyle={styles.resultContent}>
                <Text selectable style={styles.resultText}>{result}</Text>
              </ScrollView>
              <View style={styles.footerActions}>
                <AnimatedPressable
                  onPress={() => setResult('')}
                  style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                  accessibilityRole="button"
                >
                  <Text style={styles.secondaryButtonText}>Try again</Text>
                </AnimatedPressable>
                <AnimatedPressable
                  onPress={() => onUseResult(result)}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryPressed]}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>Use this version</Text>
                </AnimatedPressable>
              </View>
            </>
          ) : (
            <>
              <ScrollView
                style={styles.form}
                contentContainerStyle={styles.formContent}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.description}>{action ? actionHints[action] : ''}</Text>
                {action === 'translate' ? (
                  <>
                    <Text style={styles.label}>Translate into</Text>
                    <TextInput
                      value={targetLanguage}
                      onChangeText={setTargetLanguage}
                      placeholder="e.g. Spanish"
                      placeholderTextColor={colors.muted}
                      style={styles.languageInput}
                      maxLength={80}
                      accessibilityLabel="Target language"
                    />
                  </>
                ) : null}
                <Text style={styles.label}>{action === 'essay-maker' ? 'Your topic' : 'Your text'}</Text>
                <TextInput
                  value={text}
                  onChangeText={(value) => {
                    setText(value);
                    setError('');
                  }}
                  placeholder={action === 'essay-maker'
                    ? 'A short essay about finding courage in everyday life…'
                    : 'Write or paste your text here…'}
                  placeholderTextColor={colors.muted}
                  style={styles.textInput}
                  multiline
                  textAlignVertical="top"
                  maxLength={characterLimit}
                  accessibilityLabel={action === 'essay-maker' ? 'Essay topic' : 'Text to process'}
                  accessibilityHint="This text is sent to Gemini only when you tap the writing button."
                />
                <Text style={styles.characterCount}>{text.length}/{characterLimit}</Text>
                {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}
                <Text style={styles.privacyNote}>Only sent to Gemini when you choose to run this tool.</Text>
              </ScrollView>
              <AnimatedPressable
                onPress={() => void runAssistant()}
                disabled={isRunning}
                style={({ pressed }) => [
                  styles.primaryButton,
                  isRunning && styles.disabledButton,
                  pressed && !isRunning && styles.primaryPressed,
                ]}
                accessibilityRole="button"
                accessibilityLabel={isRunning ? 'Gemini is working' : `Run ${title}`}
                accessibilityState={{ disabled: isRunning, busy: isRunning }}
              >
                {isRunning ? <ActivityIndicator color={colors.white} /> : null}
                <Text style={styles.primaryButtonText}>
                  {isRunning ? 'One moment…' : action === 'essay-maker' ? 'Create a first draft' : 'Help me with this'}
                </Text>
              </AnimatedPressable>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    backgroundColor: 'rgba(41, 40, 50, 0.4)',
  },
  sheet: {
    maxHeight: '94%',
    padding: spacing.md,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sparkle: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  eyebrow: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  title: {
    color: colors.ink,
    fontSize: 17,
    marginTop: 2,
    fontFamily: 'Manrope_700Bold',
  },
  closeButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  form: { flexShrink: 1 },
  formContent: { paddingTop: spacing.md, paddingBottom: spacing.sm },
  description: {
    color: colors.secondaryInk,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  label: {
    color: colors.ink,
    fontSize: 12,
    marginBottom: spacing.xs,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  languageInput: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.ivory,
    color: colors.ink,
    fontSize: Platform.OS === 'web' ? 16 : 14,
    marginBottom: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  textInput: {
    minHeight: 150,
    maxHeight: 280,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.ivory,
    color: colors.ink,
    fontSize: Platform.OS === 'web' ? 16 : 14,
    lineHeight: 21,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  characterCount: {
    color: colors.muted,
    textAlign: 'right',
    fontSize: 10,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  error: {
    color: colors.error,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  privacyNote: {
    color: colors.secondaryInk,
    fontSize: 10,
    lineHeight: 16,
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  primaryButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: 15,
    backgroundColor: colors.purple,
    backgroundImage: colors.accentGradient,
    marginTop: spacing.sm,
  },
  primaryPressed: { backgroundColor: colors.purpleDark },
  disabledButton: { opacity: 0.65 },
  primaryButtonText: {
    color: colors.white,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  resultLabel: {
    color: colors.purple,
    fontSize: 10,
    letterSpacing: 1,
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  resultBox: {
    maxHeight: 380,
    marginTop: spacing.sm,
    borderRadius: 16,
    backgroundColor: colors.ivory,
  },
  resultContent: { padding: spacing.md },
  resultText: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 24,
    fontFamily: 'Georgia',
  },
  footerActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  secondaryButton: {
    minHeight: 48,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  secondaryButtonText: {
    color: colors.ink,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  pressed: { opacity: 0.82 },
});
