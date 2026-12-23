import { Modal, StyleSheet, Text, View } from 'react-native';
import { TrashIcon } from 'phosphor-react-native';

import { AnimatedPressable } from './AnimatedPressable';
import { colors, spacing } from '../theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={styles.icon}>
            <TrashIcon size={20} color={colors.error} />
          </View>
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.actions}>
            <AnimatedPressable
              onPress={onCancel}
              style={({ pressed }) => [styles.button, styles.cancelButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.cancelLabel}>{cancelLabel}</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={onConfirm}
              style={({ pressed }) => [styles.button, styles.confirmButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.confirmLabel}>{confirmLabel}</Text>
            </AnimatedPressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(40,38,58,0.46)',
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    padding: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
    shadowColor: colors.purpleDark,
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  icon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: colors.stone,
    marginBottom: spacing.md,
  },
  title: {
    color: colors.ink,
    fontSize: 20,
    lineHeight: 27,
    fontFamily: 'Manrope_700Bold',
  },
  message: {
    color: colors.secondaryInk,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.xs,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  button: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
  },
  cancelButton: { backgroundColor: colors.lilac },
  confirmButton: { backgroundColor: colors.error },
  pressed: { opacity: 0.82 },
  cancelLabel: {
    color: colors.purpleDark,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  confirmLabel: {
    color: colors.white,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
});
