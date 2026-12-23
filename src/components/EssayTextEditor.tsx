import { TextInput } from 'react-native';

import type { EssayTextEditorProps } from './EssayTextEditor.types';

export default function EssayTextEditor({
  value,
  placeholder,
  style,
  onChange,
  accessibilityLabel,
}: EssayTextEditorProps) {
  return (
    <TextInput
      value={value}
      onChangeText={(text) => onChange(text)}
      placeholder={placeholder}
      placeholderTextColor="#8B8799"
      style={style}
      multiline
      textAlignVertical="top"
      autoCorrect
      spellCheck
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Your writing is saved automatically as you type."
    />
  );
}
