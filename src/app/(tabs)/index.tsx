import { router } from 'expo-router';
import {
  ArrowRightIcon,
  CloudCheckIcon,
  SparkleIcon,
} from 'phosphor-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '../../components/AnimatedPressable';
import { AppLogo } from '../../components/AppLogo';
import { DraftCard } from '../../components/DraftCard';
import { useApp } from '../../context/AppProvider';
import { getSyncLabel } from '../../lib/sync';
import { colors, spacing } from '../../theme';

export default function HomeScreen() {
  const { profile, drafts, createDraft, syncStatus } = useApp();
  const inProgressDrafts = drafts.filter((draft) => !draft.finishedAt);
  const recentDrafts = [...inProgressDrafts]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 2);

  function startWriting() {
    const draft = createDraft();
    router.push({ pathname: '/editor', params: { id: draft.id } });
  }

  const syncCopy = getSyncLabel(syncStatus, 'home');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brand}>
            <AppLogo size={58} style={styles.brandLogo} />
          </View>
          <View style={styles.statusChip}>
            <CloudCheckIcon size={16} color={colors.green} weight="regular" />
            <Text style={styles.statusText}>{syncCopy}</Text>
          </View>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Hello, {profile?.nickname || 'writer'}.</Text>
          <Text style={styles.greetingCopy}>Take a breath. Your next story starts here.</Text>
        </View>

        <View style={styles.heroCardShell}>
          <View style={styles.heroCardUnderlay} pointerEvents="none" />
          <AnimatedPressable
            onPress={startWriting}
            accessibilityRole="button"
            accessibilityLabel="Start a new essay"
            style={({ pressed }) => [styles.heroCard, pressed && styles.heroPressed]}
          >
            <View style={styles.heroDecor}>
              <SparkleIcon size={20} color={colors.purple} weight="light" />
            </View>
            <Text style={styles.heroEyebrow}>A FRESH PAGE</Text>
            <Text style={styles.heroTitle}>Make space for{'\n'}your next idea.</Text>
            <View style={styles.heroBottom}>
              <Text style={styles.heroCta}>Start writing</Text>
              <View style={styles.arrowCircle}>
                <ArrowRightIcon size={19} color={colors.white} weight="bold" />
              </View>
            </View>
          </AnimatedPressable>
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Continue writing</Text>
            <Text style={styles.sectionSubtitle}>Your latest ideas are right here.</Text>
          </View>
          {inProgressDrafts.length > 0 ? (
            <AnimatedPressable
              onPress={() => router.navigate('/drafts')}
              style={styles.seeAllButton}
              accessibilityRole="button"
            >
              <Text style={styles.seeAllText}>See all</Text>
            </AnimatedPressable>
          ) : null}
        </View>

        {recentDrafts.length > 0 ? (
          <View style={styles.draftList}>
            {recentDrafts.map((draft) => (
              <DraftCard
                key={draft.id}
                draft={draft}
                onPress={() => router.push({ pathname: '/editor', params: { id: draft.id } })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <AppLogo size={30} />
            </View>
            <Text style={styles.emptyTitle}>Your first draft is waiting</Text>
            <Text style={styles.emptyCopy}>Start with a sentence, a thought, or just a title.</Text>
          </View>
        )}

        <Text style={styles.footerNote}>No rush. Your words are saved as you go.</Text>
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandLogo: {
    marginLeft: -6,
  },
  brandName: {
    color: colors.ink,
    fontSize: 14,
    letterSpacing: 0.7,
    fontFamily: 'Manrope_700Bold',
  },
  brandCaption: {
    color: colors.muted,
    fontSize: 8,
    letterSpacing: 0.8,
    marginTop: 1,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: colors.sage,
  },
  statusText: {
    color: colors.green,
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  greeting: { marginTop: spacing.lg, marginBottom: spacing.lg },
  greetingTitle: {
    color: colors.ink,
    fontSize: 28,
    lineHeight: 36,
    marginTop: spacing.xs,
    fontFamily: 'Manrope_700Bold',
  },
  greetingCopy: {
    color: colors.secondaryInk,
    fontSize: 14,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  heroCardShell: { position: 'relative' },
  heroCardUnderlay: {
    position: 'absolute',
    top: 7,
    left: 2,
    right: 2,
    bottom: -7,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.86)',
    backgroundColor: '#DCD4F2',
  },
  heroCard: {
    minHeight: 250,
    overflow: 'hidden',
    padding: spacing.lg,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.white,
    borderBottomWidth: 2,
    borderBottomColor: '#D8CFF1',
    backgroundColor: colors.lavender,
    backgroundImage: colors.heroGradient,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.2,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 11 },
    elevation: 5,
    zIndex: 1,
  },
  heroPressed: { opacity: 0.94, shadowOpacity: 0.08 },
  heroDecor: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  heroEyebrow: {
    color: colors.purpleDark,
    fontSize: 10,
    letterSpacing: 1.4,
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 29,
    lineHeight: 37,
    marginTop: spacing.xs,
    fontFamily: 'Georgia',
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  heroCta: {
    color: colors.purpleDark,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  arrowCircle: {
    width: 36,
    height: 36,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.purple,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 17,
    fontFamily: 'Manrope_700Bold',
  },
  sectionSubtitle: {
    color: colors.secondaryInk,
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  seeAllButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: spacing.sm,
  },
  seeAllText: {
    color: colors.purple,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  draftList: { gap: spacing.sm },
  emptyCard: {
    padding: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },
  emptyIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 14,
    marginTop: spacing.md,
    fontFamily: 'Manrope_700Bold',
  },
  emptyCopy: {
    color: colors.secondaryInk,
    fontSize: 12,
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  footerNote: {
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
    marginTop: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});
