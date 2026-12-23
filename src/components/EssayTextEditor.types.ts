import type { StyleProp, TextStyle } from 'react-native';

export type EssayTextEditorProps = {
  value: string;
  html?: string;
  placeholder: string;
  style: StyleProp<TextStyle>;
  onChange: (value: string, html?: string) => void;
  accessibilityLabel: string;
};
