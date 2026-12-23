import { StyleSheet, Text, View } from 'react-native';
import { ArrowUpRightIcon, TrashIcon } from 'phosphor-react-native';

import { AnimatedPressable } from './AnimatedPressable';
import type { Draft } from '../types';
import { colors, spacing } from '../theme';

type Props = {
  draft: Draft;
  onPress: () => void;
  onDelete?: () => void;
  badgeLabel?: string;
};

export function DraftCard({ draft, onPress, onDelete, badgeLabel = 'DRAFT' }: Props) {
  const title = draft.title.trim() || 'Untitled story';
  const preview = draft.content.trim() || 'A new idea is waiting for its first words.';
  const date = new Date(draft.updatedAt);
  const dateLabel = Number.isNaN(date.getTime())
    ? 'Recently'
    : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  return (
    <View style={styles.card}>
      <AnimatedPressable
        onPress={onPress}
        style={({ pressed }) => [styles.cardContent, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`Open ${badgeLabel === 'FINISHED' ? 'finished essay' : 'draft'} ${title}, last edited ${dateLabel}`}
      >
        <View style={styles.top}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeLabel}</Text>
          </View>
          <Text style={styles.date}>{dateLabel}</Text>
        </View>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.preview} numberOfLines={2}>{preview}</Text>
        <View style={styles.bottom}>
          <Text style={styles.wordCount}>
            {draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0} words
          </Text>
          <ArrowUpRightIcon size={18} color={colors.purple} weight="regular" />
        </View>
      </AnimatedPressable>
      {onDelete ? (
        <AnimatedPressable
          onPress={onDelete}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.deletePressed]}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${title}`}
          accessibilityHint="You will be asked to confirm before this draft is deleted."
        >
          <TrashIcon size={17} color={colors.error} />
          <Text style={styles.deleteLabel}>Delete draft</Text>
        </AnimatedPressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    shadowColor: '#C96A28',
    shadowOpacity: 0.09,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardContent: { padding: spacing.md },
  pressed: { opacity: 0.8 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: colors.lilac,
  },
  badgeText: {
    color: colors.purpleDark,
    fontSize: 9,
    letterSpacing: 1,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  date: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  title: {
    color: colors.ink,
    fontSize: 16,
    marginTop: spacing.md,
    fontFamily: 'Manrope_700Bold',
  },
  preview: {
    minHeight: 40,
    color: colors.secondaryInk,
    fontSize: 13,
    lineHeight: 20,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  wordCount: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  deleteButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  deletePressed: { backgroundColor: 'rgba(155,55,55,0.06)' },
  deleteLabel: {
    color: colors.error,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
});
