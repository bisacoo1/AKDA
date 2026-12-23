import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '../../components/AnimatedPressable';
import { ArrowRightIcon, BookOpenTextIcon } from 'phosphor-react-native';

import { allLessons, maxPoints, stages } from '../../lib/learnLessons';
import { useLearnProgress } from '../../lib/useLearnProgress';
import { colors, spacing } from '../../theme';

export default function LearnScreen() {
  const { completedLessonIds, progressReady, progressMessage } = useLearnProgress();

  const completedCount = allLessons.filter((lesson) => completedLessonIds.includes(lesson.id)).length;
  const earnedPoints = allLessons.reduce(
    (total, lesson) => total + (completedLessonIds.includes(lesson.id) ? lesson.points : 0),
    0,
  );
  const progressPercent = Math.round((completedCount / allLessons.length) * 100);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>YOUR WRITING ROADMAP</Text>
        <Text style={styles.title}>Train your editor&apos;s eye</Text>
        <Text style={styles.subtitle}>Study a writing rule, then put it to work in a sentence challenge.</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressHeading}>
            <View style={styles.progressCopy}>
              <Text style={styles.progressEyebrow}>YOUR PROGRESS</Text>
              <Text style={styles.progressTitle}>
                {progressReady ? `${completedCount} of ${allLessons.length} challenges complete` : 'Restoring your progress...'}
              </Text>
            </View>
            <View style={styles.xpBadge}>
              <Text style={styles.xpValue}>{earnedPoints} XP</Text>
            </View>
          </View>
          <View
            style={styles.progressTrack}
            accessibilityRole="progressbar"
            accessibilityLabel="Challenge progress"
            accessibilityValue={{ min: 0, max: allLessons.length, now: completedCount }}
          >
            <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
          </View>
          <Text style={styles.pointsHint}>Earn up to {maxPoints} XP by completing the roadmap.</Text>
        </View>

        {progressMessage ? (
          <Text style={styles.progressMessage} accessibilityRole="alert">{progressMessage}</Text>
        ) : null}

        <View style={styles.introCard}>
          <View style={styles.introIcon}>
            <BookOpenTextIcon size={21} color={colors.purpleDark} />
          </View>
          <View style={styles.introCopy}>
            <Text style={styles.introTitle}>CEFR-guided grammar path</Text>
            <Text style={styles.introSubtitle}>B1 through C1, with original AKDA practice</Text>
          </View>
        </View>
        <Text style={styles.sourceNote}>
          Topic sequence inspired by Test-English&apos;s grammar index; explanations and practice sentences are original to AKDA.
        </Text>

        <View style={styles.stages}>
          {stages.map((stage, stageIndex) => {
            const stageCompleted = stage.lessons.filter(
              (lesson) => completedLessonIds.includes(lesson.id),
            ).length;

            return (
              <View key={stage.id} style={styles.stageShell}>
                <View style={styles.stageUnderlay} pointerEvents="none" />
                <View style={styles.stageCard}>
                  <View style={styles.stageHeader}>
                    <View style={styles.stageNumber}>
                      <Text style={styles.stageNumberText}>0{stageIndex + 1}</Text>
                    </View>
                    <View style={styles.stageHeading}>
                      <Text style={styles.level}>{stage.level}</Text>
                      <Text style={styles.stageTitle}>{stage.title}</Text>
                      <Text style={styles.stageDescription}>{stage.description}</Text>
                    </View>
                    <Text style={styles.lessonCount}>{stageCompleted}/{stage.lessons.length} DONE</Text>
                  </View>

                  <View style={styles.lessonList}>
                    {stage.lessons.map((lesson, lessonIndex) => {
                      const isCompleted = completedLessonIds.includes(lesson.id);

                      return (
                        <AnimatedPressable
                          key={lesson.id}
                          onPress={() => router.push({
                            pathname: '/lesson/[lessonId]',
                            params: { lessonId: lesson.id },
                          })}
                          style={({ pressed }) => [
                            styles.lessonButton,
                            pressed && styles.lessonPressed,
                          ]}
                          accessibilityRole="button"
                          accessibilityLabel={`${lesson.title}, ${isCompleted ? 'completed, review lesson' : 'open lesson'}, ${lesson.points} XP`}
                        >
                          <View style={[styles.lessonNumber, isCompleted && styles.lessonNumberComplete]}>
                            <Text style={[styles.lessonNumberText, isCompleted && styles.lessonNumberTextComplete]}>
                              {isCompleted ? '✓' : String(lessonIndex + 1).padStart(2, '0')}
                            </Text>
                          </View>
                          <View style={styles.lessonCopy}>
                            <Text style={styles.lessonTitle}>{lesson.title}</Text>
                            <Text style={styles.lessonSummary}>{lesson.summary}</Text>
                          </View>
                          <Text style={styles.rowPoints}>{lesson.points} XP</Text>
                          <ArrowRightIcon size={17} color={colors.purple} />
                        </AnimatedPressable>
                      );
                    })}
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: {
    color: colors.purple,
    fontSize: 10,
    letterSpacing: 1.2,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  title: {
    color: colors.ink,
    fontSize: 27,
    marginTop: spacing.xs,
    fontFamily: 'Manrope_700Bold',
  },
  subtitle: {
    color: colors.secondaryInk,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  progressCard: {
    padding: spacing.md,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    marginBottom: spacing.md,
  },
  progressHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressCopy: { flex: 1 },
  progressEyebrow: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 0.9,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  progressTitle: {
    color: colors.ink,
    fontSize: 13,
    marginTop: 3,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  xpBadge: {
    minWidth: 62,
    minHeight: 38,
    paddingHorizontal: spacing.sm,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  xpValue: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'Manrope_700Bold',
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: 'rgba(112,96,200,0.12)',
    marginTop: spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
    backgroundColor: colors.purple,
    backgroundImage: colors.accentGradient,
  },
  pointsHint: {
    color: colors.secondaryInk,
    fontSize: 10,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  progressMessage: {
    color: colors.error,
    fontSize: 11,
    lineHeight: 16,
    marginBottom: spacing.md,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.lavender,
    backgroundImage: colors.heroGradient,
    marginBottom: spacing.lg,
  },
  introIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.82)',
  },
  introCopy: { flex: 1 },
  introTitle: {
    color: colors.ink,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  introSubtitle: {
    color: colors.purpleDark,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 3,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  sourceNote: {
    color: colors.secondaryInk,
    fontSize: 9,
    lineHeight: 14,
    marginTop: -spacing.md,
    marginBottom: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  stages: { gap: spacing.md },
  stageShell: { position: 'relative' },
  stageUnderlay: {
    position: 'absolute',
    top: 5,
    left: 1,
    right: 1,
    bottom: -5,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: '#DCD4F2',
  },
  stageCard: {
    padding: spacing.md,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.white,
    backgroundColor: colors.glass,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 3,
    zIndex: 1,
  },
  stageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(114,114,134,0.12)',
  },
  stageNumber: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
    backgroundImage: colors.heroGradient,
  },
  stageNumberText: {
    color: colors.purpleDark,
    fontSize: 14,
    fontFamily: 'Manrope_700Bold',
  },
  stageHeading: { flex: 1 },
  level: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  stageTitle: {
    color: colors.ink,
    fontSize: 14,
    marginTop: 2,
    fontFamily: 'Manrope_700Bold',
  },
  stageDescription: {
    color: colors.secondaryInk,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  lessonCount: {
    color: colors.muted,
    fontSize: 8,
    letterSpacing: 0.4,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  lessonList: { gap: spacing.xs, paddingTop: spacing.sm },
  lessonButton: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 15,
  },
  lessonPressed: { opacity: 0.82 },
  lessonNumber: {
    width: 30,
    height: 30,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(238,231,255,0.72)',
  },
  lessonNumberComplete: { backgroundColor: colors.sage },
  lessonNumberText: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  lessonNumberTextComplete: { color: colors.green },
  lessonCopy: { flex: 1 },
  lessonTitle: {
    color: colors.ink,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  lessonSummary: {
    color: colors.secondaryInk,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  rowPoints: {
    color: colors.purpleDark,
    fontSize: 9,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});
