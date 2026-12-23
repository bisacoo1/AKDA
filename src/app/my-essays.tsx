import { router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeftIcon, BookOpenTextIcon } from 'phosphor-react-native';

import { AnimatedPressable } from '../components/AnimatedPressable';
import { DraftCard } from '../components/DraftCard';
import { useApp } from '../context/AppProvider';
import { colors, spacing } from '../theme';

export default function MyEssaysScreen() {
  const { drafts } = useApp();
  const finishedEssays = useMemo(
    () => drafts
      .filter((draft) => draft.finishedAt)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [drafts],
  );

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/profile');
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AnimatedPressable
          onPress={goBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Back to profile"
        >
          <ArrowLeftIcon size={20} color={colors.ink} />
        </AnimatedPressable>
        <Text style={styles.eyebrow}>YOUR WRITING SPACE</Text>
        <Text style={styles.title}>My essays</Text>
        <Text style={styles.subtitle}>Finished writing, ready to revisit and edit.</Text>

        {finishedEssays.length > 0 ? (
          <View style={styles.list}>
            {finishedEssays.map((draft) => (
              <DraftCard
                key={draft.id}
                draft={draft}
                badgeLabel="FINISHED"
                onPress={() => router.push({ pathname: '/editor', params: { id: draft.id } })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <BookOpenTextIcon size={24} color={colors.purple} />
            </View>
            <Text style={styles.emptyTitle}>No finished essays yet</Text>
            <Text style={styles.emptyText}>
              Open a draft and tap Finish when it’s ready. Your essay will appear here.
            </Text>
          </View>
        )}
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
    paddingBottom: spacing.xxl,
  },
  backButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.glass,
    marginBottom: spacing.md,
  },
  pressed: { opacity: 0.82 },
  eyebrow: {
    color: colors.purple,
    fontSize: 10,
    letterSpacing: 1.3,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  title: {
    color: colors.ink,
    fontSize: 29,
    marginTop: spacing.xs,
    fontFamily: 'Manrope_700Bold',
  },
  subtitle: {
    color: colors.secondaryInk,
    fontSize: 13,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  list: { gap: spacing.sm },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    backgroundColor: colors.lilac,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 15,
    marginTop: spacing.md,
    fontFamily: 'Manrope_700Bold',
  },
  emptyText: {
    color: colors.secondaryInk,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});
