import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, BookOpenTextIcon } from 'phosphor-react-native';

import { AnimatedPressable } from '../../components/AnimatedPressable';
import { findLesson, findLessonStage, normalizeAnswer } from '../../lib/learnLessons';
import { useLearnProgress } from '../../lib/useLearnProgress';
import { colors, spacing } from '../../theme';

type Feedback = {
  correct: boolean;
  message: string;
};

export default function LessonScreen() {
  const { lessonId } = useLocalSearchParams<{ lessonId?: string }>();

  return <LessonContent key={lessonId ?? 'missing'} lessonId={lessonId} />;
}

function LessonContent({ lessonId }: { lessonId?: string }) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { completedLessonIds, progressReady, progressMessage, markComplete } = useLearnProgress();

  const lesson = lessonId ? findLesson(lessonId) : undefined;
  const stage = lessonId ? findLessonStage(lessonId) : undefined;
  const lessonNumber = stage?.lessons.findIndex((item) => item.id === lessonId) ?? -1;
  const isCompleted = Boolean(lessonId && completedLessonIds.includes(lessonId));

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/learn');
    }
  }

  function checkAnswer() {
    if (!lesson) return;
    if (!answer.trim()) {
      setFeedback({ correct: false, message: 'Write your correction first.' });
      return;
    }

    const isCorrect = lesson.acceptedAnswers.some(
      (acceptedAnswer) => normalizeAnswer(answer) === normalizeAnswer(acceptedAnswer),
    );

    if (!isCorrect) {
      setFeedback({
        correct: false,
        message: `Not quite. ${lesson.hint} Try again; no points are lost.`,
      });
      return;
    }

    setFeedback({ correct: true, message: lesson.explanation });
    if (completedLessonIds.includes(lesson.id)) {
      return;
    }

    markComplete(lesson.id);
  }

  if (!lesson || !stage) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Lesson not found</Text>
          <Text style={styles.notFoundText}>It may have moved or been removed from the roadmap.</Text>
          <AnimatedPressable onPress={goBack} style={styles.backToRoadmap} accessibilityRole="button">
            <Text style={styles.backToRoadmapText}>Back to Learn</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <AnimatedPressable
            onPress={goBack}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Back to Learn roadmap"
          >
            <ArrowLeftIcon size={21} color={colors.ink} />
          </AnimatedPressable>
          <View style={styles.headerMeta}>
            <Text style={styles.headerLevel}>{stage.level}</Text>
            <Text style={styles.headerLesson}>LESSON {lessonNumber + 1} OF {stage.lessons.length}</Text>
          </View>
          <View style={styles.headerPoints}>
            <Text style={styles.headerPointsText}>{lesson.points} XP</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.category}>{lesson.category}</Text>
          <Text style={styles.title}>{lesson.title}</Text>
          <Text style={styles.subtitle}>{lesson.summary}</Text>

          <View style={styles.studyCard}>
            <View style={styles.studyHeading}>
              <View style={styles.studyIcon}>
                <BookOpenTextIcon size={19} color={colors.purpleDark} />
              </View>
              <View style={styles.studyHeadingCopy}>
                <Text style={styles.studyEyebrow}>MINI LESSON</Text>
                <Text style={styles.studyTitle}>Read this before you try</Text>
              </View>
            </View>
            <Text style={styles.studyText}>{lesson.detail}</Text>
            <View style={styles.studyExample}>
              <Text style={styles.exampleEyebrow}>WORKED EXAMPLE</Text>
              <View style={styles.exampleLine}>
                <Text style={styles.exampleLabel}>Before</Text>
                <Text style={styles.exampleText}>{lesson.studyExample.before}</Text>
              </View>
              <View style={styles.correctedLine}>
                <Text style={styles.correctedLabel}>Corrected</Text>
                <Text style={styles.exampleText}>{lesson.studyExample.after}</Text>
              </View>
              <Text style={styles.exampleNote}>{lesson.studyExample.note}</Text>
            </View>
          </View>

          <View style={styles.challengeCard}>
            <View style={styles.challengeHeader}>
              <View style={styles.challengeHeading}>
                <Text style={styles.challengeEyebrow}>YOUR CHALLENGE</Text>
                <Text style={styles.challengeTitle}>Rewrite the sentence</Text>
              </View>
              <Text style={styles.challengeReward}>+{lesson.points} XP</Text>
            </View>

            <View style={styles.promptCard}>
              <Text style={styles.promptLabel}>FIND AND FIX THE ISSUE</Text>
              <Text style={styles.promptText}>{lesson.prompt}</Text>
            </View>

            {isCompleted ? (
              <View style={styles.correctCard}>
                <Text style={styles.correctTitle}>Challenge complete · +{lesson.points} XP</Text>
                <Text style={styles.correctAnswer}>{lesson.acceptedAnswers[0]}</Text>
                <Text style={styles.explanation}>{lesson.explanation}</Text>
                {progressMessage ? (
                  <Text style={styles.progressMessage} accessibilityRole="alert">{progressMessage}</Text>
                ) : null}
                <AnimatedPressable
                  onPress={goBack}
                  style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryButtonText}>Back to roadmap</Text>
                </AnimatedPressable>
              </View>
            ) : (
              <>
                <TextInput
                  value={answer}
                  onChangeText={(value) => {
                    setAnswer(value);
                    setFeedback(null);
                  }}
                  placeholder="Type your corrected sentence..."
                  placeholderTextColor={colors.muted}
                  style={styles.answerInput}
                  multiline
                  textAlignVertical="top"
                  maxLength={240}
                  accessibilityLabel="Your corrected sentence"
                  accessibilityHint="Rewrite the sentence, then check your answer."
                />
                {feedback && !feedback.correct ? (
                  <Text style={styles.incorrectFeedback} accessibilityRole="alert">
                    {feedback.message}
                  </Text>
                ) : null}
                {progressMessage ? (
                  <Text style={styles.progressMessage} accessibilityRole="alert">{progressMessage}</Text>
                ) : null}
                <AnimatedPressable
                  onPress={checkAnswer}
                  disabled={!progressReady}
                  style={({ pressed }) => [
                    styles.primaryButton,
                    !progressReady && styles.disabledButton,
                    pressed && progressReady && styles.buttonPressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Check my correction"
                  accessibilityState={{ disabled: !progressReady }}
                >
                  <Text style={styles.primaryButtonText}>
                    {progressReady ? 'Check my correction' : 'Loading progress...'}
                  </Text>
                </AnimatedPressable>
                <Text style={styles.retryNote}>Try as many times as you need. There is no penalty for a retry.</Text>
              </>
            )}
          </View>

          {!isCompleted ? (
            <AnimatedPressable
              onPress={goBack}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
              accessibilityRole="button"
              accessibilityLabel="Return to the Learn roadmap"
            >
              <Text style={styles.secondaryButtonText}>Return to roadmap</Text>
            </AnimatedPressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'transparent',
    backgroundImage: 'url("/serene-mint-wave.png")',
    backgroundSize: 'cover',
    backgroundPosition: 'bottom',
  },
  keyboard: { flex: 1 },
  header: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.glass,
  },
  headerMeta: { flex: 1 },
  headerLevel: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 0.9,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  headerLesson: {
    color: colors.secondaryInk,
    fontSize: 9,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  headerPoints: {
    minWidth: 62,
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  headerPointsText: {
    color: colors.purpleDark,
    fontSize: 11,
    fontFamily: 'Manrope_700Bold',
  },
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  category: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  title: {
    color: colors.ink,
    fontSize: 27,
    lineHeight: 34,
    marginTop: spacing.xs,
    fontFamily: 'Manrope_700Bold',
  },
  subtitle: {
    color: colors.secondaryInk,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  studyCard: {
    padding: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    marginBottom: spacing.md,
  },
  studyHeading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  studyIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  studyHeadingCopy: { flex: 1 },
  studyEyebrow: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 0.8,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  studyTitle: {
    color: colors.ink,
    fontSize: 13,
    marginTop: 2,
    fontFamily: 'Manrope_700Bold',
  },
  studyText: {
    color: colors.secondaryInk,
    fontSize: 15,
    lineHeight: 23,
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  studyExample: {
    padding: spacing.sm,
    borderRadius: 15,
    backgroundColor: 'rgba(238,231,255,0.52)',
    marginTop: spacing.md,
  },
  exampleEyebrow: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 0.8,
    marginBottom: spacing.xs,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  exampleLine: {
    padding: spacing.sm,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  correctedLine: {
    padding: spacing.sm,
    borderRadius: 11,
    backgroundColor: 'rgba(221,243,235,0.8)',
    marginTop: spacing.xs,
  },
  exampleLabel: {
    color: colors.secondaryInk,
    fontSize: 9,
    letterSpacing: 0.4,
    marginBottom: 3,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  correctedLabel: {
    color: colors.green,
    fontSize: 9,
    letterSpacing: 0.4,
    marginBottom: 3,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  exampleText: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 19,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  exampleNote: {
    color: colors.secondaryInk,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  challengeCard: {
    padding: spacing.md,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  challengeHeading: { flex: 1 },
  challengeEyebrow: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 0.9,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  challengeTitle: {
    color: colors.ink,
    fontSize: 16,
    marginTop: 3,
    fontFamily: 'Manrope_700Bold',
  },
  challengeReward: {
    color: colors.purpleDark,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  promptCard: {
    padding: spacing.md,
    borderRadius: 15,
    backgroundColor: colors.lilac,
    backgroundImage: colors.heroGradient,
  },
  promptLabel: {
    color: colors.purpleDark,
    fontSize: 8,
    letterSpacing: 0.8,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  promptText: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 22,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  answerInput: {
    minHeight: 104,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.white,
    color: colors.ink,
    fontSize: Platform.OS === 'web' ? 16 : 14,
    lineHeight: Platform.OS === 'web' ? 24 : 21,
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  incorrectFeedback: {
    color: colors.error,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  progressMessage: {
    color: colors.error,
    fontSize: 11,
    lineHeight: 16,
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  primaryButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.purple,
    backgroundImage: colors.accentGradient,
    marginTop: spacing.md,
  },
  disabledButton: { opacity: 0.6 },
  buttonPressed: { opacity: 0.84 },
  primaryButtonText: {
    color: colors.white,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  retryNote: {
    color: colors.secondaryInk,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  correctCard: {
    padding: spacing.md,
    borderRadius: 15,
    backgroundColor: colors.sage,
    marginTop: spacing.md,
  },
  correctTitle: {
    color: colors.green,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  correctAnswer: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  explanation: {
    color: colors.secondaryInk,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  secondaryButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    marginTop: spacing.md,
  },
  secondaryPressed: { opacity: 0.82 },
  secondaryButtonText: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  notFoundTitle: {
    color: colors.ink,
    fontSize: 20,
    textAlign: 'center',
    fontFamily: 'Manrope_700Bold',
  },
  notFoundText: {
    color: colors.secondaryInk,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: spacing.sm,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  backToRoadmap: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: 14,
    backgroundColor: colors.lilac,
    marginTop: spacing.lg,
  },
  backToRoadmapText: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});
