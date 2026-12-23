import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MagnifyingGlassIcon, NotebookIcon, XIcon } from 'phosphor-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '../../components/AnimatedPressable';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DraftCard } from '../../components/DraftCard';
import { useApp } from '../../context/AppProvider';
import { colors, spacing } from '../../theme';
import type { Draft } from '../../types';

export default function DraftsScreen() {
  const { drafts, deleteDraft } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [draftToDelete, setDraftToDelete] = useState<Draft | null>(null);
  const sortedDrafts = useMemo(
    () => drafts
      .filter((draft) => !draft.finishedAt)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [drafts],
  );
  const filteredDrafts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return sortedDrafts;
    return sortedDrafts.filter((draft) => (
      `${draft.title}\n${draft.content}`.toLowerCase().includes(query)
    ));
  }, [searchQuery, sortedDrafts]);

  function confirmDelete() {
    if (!draftToDelete) return;
    deleteDraft(draftToDelete.id);
    setDraftToDelete(null);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>YOUR WRITING SPACE</Text>
        <Text style={styles.title}>My drafts</Text>
        <Text style={styles.subtitle}>Every thought has a place to land.</Text>

        {sortedDrafts.length > 0 ? (
          <>
            <View style={styles.searchBox}>
              <MagnifyingGlassIcon size={19} color={colors.muted} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search titles and essay text"
                placeholderTextColor={colors.muted}
                style={styles.searchInput}
                returnKeyType="search"
                maxLength={120}
                accessibilityLabel="Search drafts"
                accessibilityHint="Filters drafts by title and essay text."
              />
              {searchQuery.length > 0 ? (
                <AnimatedPressable
                  onPress={() => setSearchQuery('')}
                  style={styles.clearSearch}
                  accessibilityRole="button"
                  accessibilityLabel="Clear draft search"
                >
                  <XIcon size={18} color={colors.muted} />
                </AnimatedPressable>
              ) : null}
            </View>
            <Text style={styles.resultsCount}>
              {filteredDrafts.length} {filteredDrafts.length === 1 ? 'draft' : 'drafts'}
            </Text>

            {filteredDrafts.length > 0 ? (
              <View style={styles.list}>
                {filteredDrafts.map((draft) => (
                  <DraftCard
                    key={draft.id}
                    draft={draft}
                    onPress={() => router.push({ pathname: '/editor', params: { id: draft.id } })}
                    onDelete={() => setDraftToDelete(draft)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.noResults}>
                <Text style={styles.noResultsTitle}>No drafts match that search</Text>
                <Text style={styles.noResultsText}>Try another title or a phrase from the essay.</Text>
              </View>
            )}
          </>
        ) : (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <NotebookIcon size={24} color={colors.purple} />
            </View>
            <Text style={styles.emptyTitle}>Nothing here just yet</Text>
            <Text style={styles.emptyText}>
              Tap the + when inspiration finds you. Finished essays are in Profile → My essays.
            </Text>
          </View>
        )}
      </ScrollView>
      <ConfirmDialog
        visible={draftToDelete !== null}
        title="Delete this draft?"
        message={`"${draftToDelete?.title.trim() || 'Untitled story'}" will be permanently deleted.`}
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => setDraftToDelete(null)}
      />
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
  content: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.xl },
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
  searchBox: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    backgroundColor: colors.glass,
  },
  searchInput: {
    flex: 1,
    minHeight: 50,
    paddingVertical: spacing.xs,
    color: colors.ink,
    fontSize: Platform.OS === 'web' ? 16 : 13,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  clearSearch: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  resultsCount: {
    color: colors.muted,
    fontSize: 10,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  list: { gap: spacing.sm },
  noResults: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  noResultsTitle: {
    color: colors.ink,
    fontSize: 14,
    textAlign: 'center',
    fontFamily: 'Manrope_700Bold',
  },
  noResultsText: {
    color: colors.secondaryInk,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 52,
    paddingHorizontal: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
    textAlign: 'center',
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});
