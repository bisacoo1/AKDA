import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowUpRightIcon, BookOpenTextIcon, UserCircleIcon } from 'phosphor-react-native';

import { AnimatedPressable } from '../../components/AnimatedPressable';
import { useApp } from '../../context/AppProvider';
import { getSyncLabel } from '../../lib/sync';
import { colors, spacing } from '../../theme';

export default function ProfileScreen() {
  const { profile, drafts, updateNickname, syncStatus } = useApp();
  const [nicknameInput, setNicknameInput] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const nickname = nicknameInput ?? profile?.nickname ?? '';
  const finishedCount = drafts.filter((draft) => draft.finishedAt).length;
  const draftCount = drafts.length - finishedCount;
  const wordCount = drafts.reduce((total, draft) => {
    const content = draft.content.trim();
    return total + (content ? content.split(/\s+/).length : 0);
  }, 0);
  const displayName = profile?.nickname.trim() || 'Writer';
  const initials = displayName.slice(0, 1).toUpperCase();

  async function save() {
    const cleanNickname = nickname.trim();
    if (!cleanNickname) {
      setMessage('Add a nickname before saving.');
      return;
    }
    if (isSaving) return;

    setIsSaving(true);
    try {
      await updateNickname(cleanNickname);
      setNicknameInput(null);
      setMessage('Nickname saved on this device.');
    } catch (error) {
      console.error('Unable to save the AKDA nickname on this device.', error);
      setMessage('We couldn’t save that just now. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }

  const localId = profile?.deviceId ?? '';
  const syncLabel = getSyncLabel(syncStatus, 'profile');

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>ACCOUNT</Text>
        <Text style={styles.title}>Your writing space</Text>
        <Text style={styles.subtitle}>Your profile, writing progress, and local backup status.</Text>

        <View style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              {profile?.nickname ? (
                <Text style={styles.avatarInitial}>{initials}</Text>
              ) : (
                <UserCircleIcon size={30} color={colors.purple} weight="regular" />
              )}
            </View>
            <View style={styles.profileIdentity}>
              <Text style={styles.cardTitle}>{displayName}</Text>
              <Text style={styles.cardCopy}>Private by default · No sign-in required</Text>
            </View>
          </View>

          <Text style={styles.inputLabel}>Display name</Text>
          <View style={styles.nameEditor}>
            <TextInput
              value={nickname}
              onChangeText={(value) => {
                setNicknameInput(value);
                setMessage('');
              }}
              placeholder="Add a nickname"
              placeholderTextColor={colors.muted}
              style={styles.input}
              maxLength={32}
              autoCapitalize="words"
              accessibilityLabel="Your nickname"
            />
            <AnimatedPressable
              onPress={() => void save()}
              style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, isSaving && styles.savingButton]}
              accessibilityRole="button"
              accessibilityLabel="Save nickname"
              disabled={isSaving}
            >
              <Text style={styles.saveButtonText}>{isSaving ? 'Saving…' : 'Save name'}</Text>
            </AnimatedPressable>
          </View>
          {message ? <Text style={styles.feedback}>{message}</Text> : null}
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Your writing</Text>
          <Text style={styles.sectionHint}>A little progress adds up.</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{draftCount}</Text>
            <Text style={styles.statLabel}>DRAFTS</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{finishedCount}</Text>
            <Text style={styles.statLabel}>FINISHED</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{wordCount.toLocaleString()}</Text>
            <Text style={styles.statLabel}>WORDS</Text>
          </View>
        </View>

        <AnimatedPressable
          onPress={() => router.push('/my-essays')}
          style={({ pressed }) => [styles.essaysLink, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`My essays, ${finishedCount} finished`}
        >
          <View style={styles.essaysIcon}>
            <BookOpenTextIcon size={22} color={colors.purple} />
          </View>
          <View style={styles.essaysCopy}>
            <Text style={styles.essaysTitle}>My essays</Text>
            <Text style={styles.essaysSubtitle}>
              {finishedCount === 0
                ? 'Finished essays will be saved here.'
                : `${finishedCount} finished ${finishedCount === 1 ? 'essay' : 'essays'}`}
            </Text>
          </View>
          <Text style={styles.essaysCount}>{finishedCount}</Text>
          <ArrowUpRightIcon size={18} color={colors.purple} />
        </AnimatedPressable>

        <View style={styles.storageCard}>
          <View style={styles.storageHeader}>
            <View style={styles.storageIcon}>
              <UserCircleIcon size={20} color={colors.green} weight="regular" />
            </View>
            <View style={styles.storageCopy}>
              <Text style={styles.storageTitle}>Your data stays yours</Text>
              <Text style={styles.storageHint}>Drafts are saved on this device first.</Text>
            </View>
          </View>
          <View style={styles.storageDivider} />
          <View style={styles.deviceRow}>
            <Text style={styles.deviceLabel}>BACKUP STATUS</Text>
            <Text style={styles.localBadge}>{syncLabel}</Text>
          </View>
          <Text style={styles.deviceLabel}>DEVICE ID</Text>
          <Text selectable style={styles.deviceId}>{localId || 'Creating your device ID…'}</Text>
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
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  eyebrow: {
    color: colors.purple,
    fontSize: 10,
    letterSpacing: 1.2,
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
    lineHeight: 20,
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  profileIdentity: { flex: 1 },
  nameEditor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 17,
    fontFamily: 'Manrope_700Bold',
  },
  sectionHint: {
    color: colors.muted,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 88,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  statValue: {
    color: colors.ink,
    fontSize: 22,
    fontFamily: 'Manrope_700Bold',
  },
  statLabel: {
    color: colors.muted,
    fontSize: 9,
    letterSpacing: 0.7,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  essaysLink: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.glass,
    marginTop: spacing.sm,
  },
  essaysIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: colors.lilac,
  },
  essaysCopy: { flex: 1 },
  essaysTitle: {
    color: colors.ink,
    fontSize: 14,
    fontFamily: 'Manrope_700Bold',
  },
  essaysSubtitle: {
    color: colors.secondaryInk,
    fontSize: 12,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  essaysCount: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  profileCard: {
    padding: spacing.md,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.lilac,
  },
  avatarInitial: {
    color: colors.purpleDark,
    fontSize: 22,
    fontFamily: 'Manrope_700Bold',
  },
  cardTitle: {
    color: colors.ink,
    fontSize: 17,
    fontFamily: 'Manrope_700Bold',
  },
  cardCopy: {
    color: colors.secondaryInk,
    fontSize: 11,
    marginTop: 3,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  inputLabel: {
    color: colors.secondaryInk,
    fontSize: 11,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: spacing.md,
    color: colors.ink,
    backgroundColor: colors.ivory,
    fontSize: Platform.OS === 'web' ? 16 : 14,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  saveButton: {
    minWidth: 104,
    minHeight: 50,
    paddingHorizontal: spacing.sm,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.purple,
  },
  savingButton: { opacity: 0.7 },
  pressed: { opacity: 0.82 },
  saveButtonText: {
    color: colors.white,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  feedback: {
    color: colors.green,
    fontSize: 11,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  storageCard: {
    padding: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.62)',
    marginTop: spacing.md,
  },
  storageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  storageIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: colors.sage,
  },
  storageCopy: { flex: 1 },
  storageTitle: {
    color: colors.ink,
    fontSize: 13,
    fontFamily: 'Manrope_700Bold',
  },
  storageHint: {
    color: colors.secondaryInk,
    fontSize: 11,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  storageDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
  deviceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  deviceLabel: {
    color: colors.muted,
    fontSize: 10,
    letterSpacing: 0.5,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  localBadge: {
    color: colors.green,
    fontSize: 10,
    textAlign: 'right',
    flexShrink: 1,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  deviceId: {
    color: colors.secondaryInk,
    fontSize: 11,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
});
