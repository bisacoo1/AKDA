import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  BookOpenTextIcon,
  CheckIcon,
  CheckCircleIcon,
  DotsThreeIcon,
  MagicWandIcon,
  TrashIcon,
  TranslateIcon,
} from 'phosphor-react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { jsPDF } from 'jspdf';

import { ConfirmDialog } from '../components/ConfirmDialog';
import { AnimatedPressable } from '../components/AnimatedPressable';
import EssayTextEditor from '../components/EssayTextEditor';
import { WritingAssistantSheet } from '../components/WritingAssistantSheet';
import { useApp } from '../context/AppProvider';
import { escapeHtml, sanitizeRichTextHtml } from '../lib/richText';
import { getSyncLabel } from '../lib/sync';
import type { WritingAction } from '../lib/writingAssistant';
import type { EssayFormatting } from '../types';
import { colors, spacing } from '../theme';

const DEFAULT_FORMATTING: EssayFormatting = {
  fontFamily: 'Georgia',
  fontSize: 18,
  lineSpacing: '1.5',
  bold: false,
  italic: false,
};

const FONT_OPTIONS: EssayFormatting['fontFamily'][] = [
  'Times New Roman',
  'Arial',
  'Calibri',
  'Cambria',
  'Garamond',
  'Georgia',
];

const LINE_SPACING: Record<EssayFormatting['lineSpacing'], number> = {
  single: 1.2,
  '1.5': 1.5,
  double: 2,
};

export default function EditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { drafts, updateDraft, deleteDraft, syncStatus } = useApp();
  const draft = drafts.find((item) => item.id === id);
  const [activeAction, setActiveAction] = useState<WritingAction | null>(null);
  const [isDeleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [isSaveMenuVisible, setSaveMenuVisible] = useState(false);
  const [isActionsMenuVisible, setActionsMenuVisible] = useState(false);
  const formatting = draft?.formatting ?? DEFAULT_FORMATTING;
  const [fontSizeInput, setFontSizeInput] = useState(String(formatting.fontSize));
  const [fontSizeError, setFontSizeError] = useState('');

  function updateFormatting(changes: Partial<EssayFormatting>) {
    if (!draft) return;
    updateDraft(draft.id, {
      formatting: { ...formatting, ...changes },
    });
  }

  function commitFontSize() {
    const fontSize = Number(fontSizeInput);
    if (!Number.isFinite(fontSize) || fontSize < 8 || fontSize > 72) {
      setFontSizeError('Enter a size from 8 to 72 pt.');
      setFontSizeInput(String(formatting.fontSize));
      return;
    }

    setFontSizeError('');
    setFontSizeInput(String(fontSize));
    updateFormatting({ fontSize });
  }

  function useAssistantResult(result: string) {
    if (draft) updateDraft(draft.id, { content: result, contentHtml: undefined });
    setActiveAction(null);
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(tabs)/drafts');
    }
  }

  function getExportName(extension: 'txt' | 'doc' | 'pdf') {
    const title = draft?.title.trim() || 'Untitled essay';
    const safeTitle = title.replace(/[<>:"/\\|?*\u0000-\u001F]/g, '-').slice(0, 80);
    return `${safeTitle}.${extension}`;
  }

  function downloadWebFile(content: string | Blob, fileName: string, mimeType: string) {
    const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  async function saveAs(format: 'txt' | 'doc' | 'pdf') {
    if (!draft) return;
    setSaveMenuVisible(false);

    const title = draft.title.trim() || 'Untitled essay';
    const content = draft.content.trim();
    const documentText = content ? `${title}\n\n${content}` : title;
    const safeTitle = escapeHtml(title);
    const richContentHtml = draft.contentHtml
      ? sanitizeRichTextHtml(draft.contentHtml)
      : escapeHtml(content).replace(/\r?\n/g, '<br>');
    const fontCssFamily = `${formatting.fontFamily}, ${formatting.fontFamily === 'Arial' || formatting.fontFamily === 'Calibri' ? 'sans-serif' : 'serif'}`;
    const lineSpacing = LINE_SPACING[formatting.lineSpacing];

    try {
      if (Platform.OS === 'web') {
        if (format === 'pdf') {
          const pdf = new jsPDF();
          const pdfFamily = formatting.fontFamily === 'Arial' || formatting.fontFamily === 'Calibri'
            ? 'helvetica'
            : 'times';
          const pdfFont = formatting.bold && formatting.italic
            ? 'bolditalic'
            : formatting.bold
              ? 'bold'
              : formatting.italic
                ? 'italic'
                : 'normal';
          pdf.setFont(pdfFamily, pdfFont);
          pdf.setFontSize(formatting.fontSize);
          pdf.text(title, 20, 20);
          pdf.setFontSize(formatting.fontSize);
          const lines = pdf.splitTextToSize(content, 170);
          pdf.text(lines, 20, 32, { lineHeightFactor: lineSpacing });
          pdf.save(getExportName('pdf'));
        } else if (format === 'doc') {
          const html = `<html><head><meta charset="utf-8"><title>${safeTitle}</title></head><body style="font-family:${fontCssFamily};font-size:${formatting.fontSize}pt;line-height:${lineSpacing};font-weight:${formatting.bold ? 'bold' : 'normal'};font-style:${formatting.italic ? 'italic' : 'normal'}"><h1>${safeTitle}</h1><p>${richContentHtml}</p></body></html>`;
          downloadWebFile(html, getExportName('doc'), 'application/msword');
        } else {
          downloadWebFile(documentText, getExportName('txt'), 'text/plain;charset=utf-8');
        }
        return;
      }

      const directory = FileSystem.cacheDirectory;
      if (!directory) throw new Error('No temporary file directory is available.');
      const fileName = getExportName(format);
      const fileUri = `${directory}${fileName}`;

      if (format === 'pdf') {
        const html = `<html><head><meta charset="utf-8"></head><body style="font-family:${fontCssFamily};font-size:${formatting.fontSize}pt;line-height:${lineSpacing};font-weight:${formatting.bold ? 'bold' : 'normal'};font-style:${formatting.italic ? 'italic' : 'normal'}"><h1>${safeTitle}</h1><p>${richContentHtml}</p></body></html>`;
        const result = await Print.printToFileAsync({ html, base64: false });
        await Sharing.shareAsync(result.uri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Save PDF',
        });
        return;
      }

      await FileSystem.writeAsStringAsync(
        fileUri,
        format === 'doc'
          ? `<html><head><meta charset="utf-8"></head><body style="font-family:${fontCssFamily};font-size:${formatting.fontSize}pt;line-height:${lineSpacing};font-weight:${formatting.bold ? 'bold' : 'normal'};font-style:${formatting.italic ? 'italic' : 'normal'}"><h1>${safeTitle}</h1><p>${richContentHtml}</p></body></html>`
          : documentText,
        { encoding: FileSystem.EncodingType.UTF8 },
      );

      await Sharing.shareAsync(fileUri, {
        mimeType: format === 'doc' ? 'application/msword' : 'text/plain',
        dialogTitle: `Save ${format.toUpperCase()}`,
      });
    } catch (error) {
      console.error('Unable to export the AKDA essay.', error);
      Alert.alert('Could not save', 'Please try again.');
    }
  }

  function removeDraft() {
    setActionsMenuVisible(false);
    setDeleteDialogVisible(true);
  }

  function confirmRemoveDraft() {
    if (!draft) return;
    deleteDraft(draft.id);
    goBack();
  }

  if (!draft) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.missing}>
          <Text style={styles.missingTitle}>Draft not found</Text>
          <AnimatedPressable onPress={goBack} accessibilityRole="button">
            <Text style={styles.missingAction}>Go back</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    );
  }

  const saveLabel = getSyncLabel(syncStatus);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <AnimatedPressable
            onPress={goBack}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Back to drafts"
          >
            <ArrowLeftIcon size={22} color={colors.ink} />
          </AnimatedPressable>
          <View style={styles.saveStatus}>
            <CheckIcon size={14} color={syncStatus === 'error' ? colors.error : colors.green} weight="bold" />
            <Text style={[styles.saveLabel, syncStatus === 'error' && styles.saveError]}>{saveLabel}</Text>
          </View>
          <View style={styles.headerActions}>
            <AnimatedPressable
              onPress={() => setSaveMenuVisible(true)}
              style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Save essay"
            >
              <CheckCircleIcon size={17} color={colors.green} />
              <Text style={styles.saveButtonText}>Save</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => setActionsMenuVisible(true)}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Open essay actions"
            >
              <DotsThreeIcon size={24} color={colors.ink} weight="bold" />
            </AnimatedPressable>
          </View>
        </View>

        <ScrollView
          style={styles.editorScroll}
          contentContainerStyle={styles.editorContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.editorKicker}>A STORY IN THE MAKING</Text>
          <TextInput
            value={draft.title}
            onChangeText={(title) => updateDraft(draft.id, { title })}
            placeholder="Give your story a title"
            placeholderTextColor={colors.muted}
            style={styles.titleInput}
            multiline
            maxLength={120}
            accessibilityLabel="Essay title"
            returnKeyType="next"
            autoCorrect
            spellCheck
          />
          <View style={styles.divider} />
          <EssayTextEditor
            value={draft.content}
            html={draft.contentHtml}
            placeholder="Every great story begins somewhere…"
            onChange={(content, contentHtml) => updateDraft(draft.id, { content, contentHtml })}
            style={[
              styles.bodyInput,
              {
                fontFamily: formatting.fontFamily,
                fontSize: formatting.fontSize,
                lineHeight: formatting.fontSize * LINE_SPACING[formatting.lineSpacing],
                fontWeight: formatting.bold ? 'bold' : 'normal',
                fontStyle: formatting.italic ? 'italic' : 'normal',
              },
            ]}
            accessibilityLabel="Essay text"
          />
          <Text style={styles.wordCount}>
            {draft.content.trim() ? draft.content.trim().split(/\s+/).length : 0} words
          </Text>
        </ScrollView>

        <View style={styles.toolbar}>
          <View style={styles.toolbarHint}>
            <Text style={styles.toolbarHintText}>Your words, your pace.</Text>
          </View>
          <View style={styles.toolbarActions}>
            <AnimatedPressable onPress={() => setActiveAction('essay-maker')} style={styles.toolButton} accessibilityRole="button" accessibilityLabel="Create essay from a topic">
              <BookOpenTextIcon size={17} color={colors.purple} />
              <Text style={styles.toolButtonText}>Essay maker</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => setActiveAction('enhance')} style={styles.toolButton} accessibilityRole="button" accessibilityLabel="Enhance essay">
              <MagicWandIcon size={17} color={colors.purple} />
              <Text style={styles.toolButtonText}>Enhance</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => setActiveAction('grammar')} style={styles.toolButton} accessibilityRole="button" accessibilityLabel="Check grammar">
              <CheckCircleIcon size={17} color={colors.purple} />
              <Text style={styles.toolButtonText}>Grammar</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => setActiveAction('translate')} style={styles.toolButton} accessibilityRole="button" accessibilityLabel="Translate essay">
              <TranslateIcon size={17} color={colors.purple} />
              <Text style={styles.toolButtonText}>Translate</Text>
            </AnimatedPressable>
          </View>
        </View>
      </KeyboardAvoidingView>
      <WritingAssistantSheet
        key={activeAction ?? 'closed'}
        action={activeAction}
        visible={activeAction !== null}
        initialText={activeAction === 'essay-maker' ? '' : draft.content}
        onClose={() => setActiveAction(null)}
        onUseResult={useAssistantResult}
      />
      <Modal
        visible={isActionsMenuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setActionsMenuVisible(false)}
      >
        <View style={styles.actionsMenuBackdrop}>
          <View style={styles.actionsMenu}>
            <ScrollView
              style={styles.actionsMenuScroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
            <Text style={styles.actionsMenuTitle}>Essay actions</Text>
            <Text style={styles.formatSectionTitle}>Font</Text>
            <View style={styles.fontChoices}>
              {FONT_OPTIONS.map((fontFamily) => (
                <AnimatedPressable
                  key={fontFamily}
                  onPress={() => updateFormatting({ fontFamily })}
                  style={[
                    styles.fontChoice,
                    formatting.fontFamily === fontFamily && styles.formatChoiceSelected,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={[
                    styles.formatChoiceText,
                    formatting.fontFamily === fontFamily && styles.formatChoiceTextSelected,
                  ]}>
                    {fontFamily}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
            <Text style={styles.formatSectionTitle}>Size</Text>
            <View style={styles.fontSizeField}>
              <TextInput
                value={fontSizeInput}
                onChangeText={(value) => {
                  setFontSizeInput(value.replace(/[^0-9.]/g, ''));
                  setFontSizeError('');
                }}
                onEndEditing={commitFontSize}
                keyboardType="decimal-pad"
                maxLength={5}
                style={styles.fontSizeInput}
                accessibilityLabel="Font size in points"
              />
              <Text style={styles.fontSizeUnit}>pt</Text>
            </View>
            {fontSizeError ? <Text style={styles.fontSizeError}>{fontSizeError}</Text> : null}
            <Text style={styles.formatSectionTitle}>Spacing</Text>
            <View style={styles.formatRow}>
              {(['single', '1.5', 'double'] as const).map((lineSpacing) => (
                <AnimatedPressable
                  key={lineSpacing}
                  onPress={() => updateFormatting({ lineSpacing })}
                  style={[
                    styles.formatChoice,
                    formatting.lineSpacing === lineSpacing && styles.formatChoiceSelected,
                  ]}
                  accessibilityRole="button"
                >
                  <Text style={[
                    styles.formatChoiceText,
                    formatting.lineSpacing === lineSpacing && styles.formatChoiceTextSelected,
                  ]}>
                    {lineSpacing === 'single' ? 'Single' : lineSpacing === '1.5' ? '1.5' : 'Double'}
                  </Text>
                </AnimatedPressable>
              ))}
            </View>
            {Platform.OS !== 'web' ? <View style={styles.styleRow}>
              <AnimatedPressable
                onPress={() => updateFormatting({ bold: !formatting.bold })}
                style={[styles.styleButton, formatting.bold && styles.formatChoiceSelected]}
                accessibilityRole="button"
              >
                <Text style={[styles.boldStyleText, formatting.bold && styles.formatChoiceTextSelected]}>B</Text>
              </AnimatedPressable>
              <AnimatedPressable
                onPress={() => updateFormatting({ italic: !formatting.italic })}
                style={[styles.styleButton, formatting.italic && styles.formatChoiceSelected]}
                accessibilityRole="button"
              >
                <Text style={[styles.italicStyleText, formatting.italic && styles.formatChoiceTextSelected]}>I</Text>
              </AnimatedPressable>
            </View> : null}
            <AnimatedPressable
              onPress={() => {
                setActionsMenuVisible(false);
                setSaveMenuVisible(true);
              }}
              style={styles.actionMenuButton}
              accessibilityRole="button"
            >
              <CheckCircleIcon size={20} color={colors.green} />
              <Text style={styles.actionMenuText}>Save as</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={removeDraft}
              style={styles.actionMenuButton}
              accessibilityRole="button"
            >
              <TrashIcon size={20} color={colors.error} />
              <Text style={[styles.actionMenuText, styles.deleteActionText]}>Delete draft</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => setActionsMenuVisible(false)}
              style={({ pressed }) => [styles.cancelSaveButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.cancelSaveText}>Cancel</Text>
            </AnimatedPressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal
        visible={isSaveMenuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSaveMenuVisible(false)}
      >
        <View style={styles.saveMenuBackdrop}>
          <View style={styles.saveMenu}>
            <Text style={styles.saveMenuTitle}>Save as</Text>
            <Text style={styles.saveMenuSubtitle}>Choose a file format for this essay.</Text>
            <AnimatedPressable onPress={() => void saveAs('pdf')} style={styles.formatButton} accessibilityRole="button">
              <View>
                <Text style={styles.formatTitle}>PDF</Text>
                <Text style={styles.formatDescription}>Portable document</Text>
              </View>
              <Text style={styles.formatExtension}>.pdf</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => void saveAs('doc')} style={styles.formatButton} accessibilityRole="button">
              <View>
                <Text style={styles.formatTitle}>Word</Text>
                <Text style={styles.formatDescription}>Editable Word document</Text>
              </View>
              <Text style={styles.formatExtension}>.doc</Text>
            </AnimatedPressable>
            <AnimatedPressable onPress={() => void saveAs('txt')} style={styles.formatButton} accessibilityRole="button">
              <View>
                <Text style={styles.formatTitle}>Text file</Text>
                <Text style={styles.formatDescription}>Plain text</Text>
              </View>
              <Text style={styles.formatExtension}>.txt</Text>
            </AnimatedPressable>
            <AnimatedPressable
              onPress={() => setSaveMenuVisible(false)}
              style={({ pressed }) => [styles.cancelSaveButton, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.cancelSaveText}>Cancel</Text>
            </AnimatedPressable>
          </View>
        </View>
      </Modal>
      <ConfirmDialog
        visible={isDeleteDialogVisible}
        title="Delete this draft?"
        message="This can’t be undone."
        confirmLabel="Delete"
        cancelLabel="Keep writing"
        onConfirm={confirmRemoveDraft}
        onCancel={() => setDeleteDialogVisible(false)}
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
  keyboard: { flex: 1 },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: 14,
    backgroundColor: colors.lilac,
  },
  saveButtonText: {
    color: colors.purpleDark,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  pressed: { opacity: 0.82 },
  saveStatus: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  saveLabel: {
    color: colors.green,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  saveError: { color: colors.error },
  actionsMenuBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(40,38,58,0.46)',
  },
  actionsMenu: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '90%',
    alignSelf: 'center',
    padding: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
  },
  actionsMenuScroll: { flexGrow: 0, flexShrink: 1 },
  actionsMenuTitle: {
    color: colors.ink,
    fontSize: 20,
    marginBottom: spacing.sm,
    fontFamily: 'Manrope_700Bold',
  },
  actionMenuButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
  },
  actionMenuText: {
    color: colors.ink,
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  deleteActionText: { color: colors.error },
  formatSectionTitle: {
    color: colors.muted,
    fontSize: 10,
    marginTop: spacing.sm,
    marginBottom: 6,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  formatRow: {
    flexDirection: 'row',
    gap: 6,
  },
  fontChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  fontChoice: {
    flexGrow: 1,
    minWidth: 110,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
  },
  fontSizeField: {
    width: 110,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.ivory,
  },
  fontSizeInput: {
    flex: 1,
    padding: 0,
    color: colors.ink,
    fontSize: Platform.OS === 'web' ? 16 : 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  fontSizeUnit: {
    color: colors.muted,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  fontSizeError: {
    color: colors.error,
    fontSize: 11,
    marginTop: 4,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  formatChoice: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
  },
  formatChoiceSelected: {
    borderColor: colors.purple,
    backgroundColor: colors.lilac,
  },
  formatChoiceText: {
    color: colors.secondaryInk,
    fontSize: 11,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  formatChoiceTextSelected: {
    color: colors.purpleDark,
  },
  styleRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  styleButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
  },
  boldStyleText: {
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'Manrope_700Bold',
  },
  italicStyleText: {
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'Georgia',
  },
  saveMenuBackdrop: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(40,38,58,0.46)',
  },
  saveMenu: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    padding: spacing.lg,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: colors.surface,
  },
  saveMenuTitle: {
    color: colors.ink,
    fontSize: 20,
    fontFamily: 'Manrope_700Bold',
  },
  saveMenuSubtitle: {
    color: colors.secondaryInk,
    fontSize: 13,
    marginTop: spacing.xs,
    marginBottom: spacing.md,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  formatButton: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    marginTop: spacing.xs,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.ivory,
  },
  formatTitle: {
    color: colors.ink,
    fontSize: 14,
    fontFamily: 'Manrope_700Bold',
  },
  formatDescription: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 2,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  formatExtension: {
    color: colors.purple,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  cancelSaveButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    borderRadius: 15,
    backgroundColor: colors.lilac,
  },
  cancelSaveText: {
    color: colors.purpleDark,
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  editorScroll: { flex: 1 },
  editorContent: {
    minHeight: '100%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  editorKicker: {
    color: colors.purple,
    fontSize: 9,
    letterSpacing: 1.3,
    marginBottom: spacing.sm,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  titleInput: {
    minHeight: 62,
    padding: 0,
    color: colors.ink,
    fontSize: 27,
    lineHeight: 36,
    fontFamily: 'Manrope_700Bold',
  },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.md },
  bodyInput: {
    flex: 1,
    minHeight: 300,
    padding: 0,
    color: colors.ink,
    fontSize: 18,
    lineHeight: 31,
    fontFamily: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }),
  },
  wordCount: {
    color: colors.muted,
    fontSize: 10,
    textAlign: 'right',
    marginTop: spacing.md,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  toolbar: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.glassBorder,
    backgroundColor: colors.glass,
  },
  toolbarHint: { paddingHorizontal: spacing.xs, paddingBottom: spacing.xs },
  toolbarHintText: {
    color: colors.muted,
    fontSize: 10,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  toolbarActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  toolButton: {
    minHeight: 44,
    flexBasis: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: 14,
    backgroundColor: colors.lilac,
    backgroundImage: colors.heroGradient,
  },
  toolButtonText: {
    color: colors.purpleDark,
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  missingTitle: { color: colors.ink, fontSize: 17, fontFamily: 'Manrope_700Bold' },
  missingAction: { color: colors.purple, fontSize: 14, fontFamily: 'PlusJakartaSans_700Bold' },
});
