import { createElement, useEffect, useRef, useState } from 'react';
import type { ClipboardEvent, MouseEvent } from 'react';
import { StyleSheet } from 'react-native';

import type { EssayTextEditorProps } from './EssayTextEditor.types';

type InlineFormat = 'bold' | 'italic';

const toolbarButtonStyle = {
  minWidth: 36,
  height: 36,
  border: '1px solid #D9D4E5',
  borderRadius: 9,
  backgroundColor: '#FFFFFF',
  color: '#28263A',
  cursor: 'pointer',
  fontSize: 16,
  fontWeight: 700,
} as const;

function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function plainTextToHtml(text: string) {
  return escapeHtml(text).replace(/\r?\n/g, '<br>');
}

function sanitizeHtml(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;

  function serialize(node: Node): string {
    if (node.nodeType === Node.TEXT_NODE) return escapeHtml(node.textContent ?? '');
    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const element = node as HTMLElement;
    const children = Array.from(element.childNodes).map(serialize).join('');
    switch (element.tagName.toLowerCase()) {
      case 'b':
      case 'strong':
        return `<strong>${children}</strong>`;
      case 'i':
      case 'em':
        return `<em>${children}</em>`;
      case 'br':
        return '<br>';
      case 'div':
      case 'p':
        return `${children}<br>`;
      case 'script':
      case 'style':
      case 'iframe':
      case 'object':
        return '';
      default:
        return children;
    }
  }

  return Array.from(template.content.childNodes)
    .map(serialize)
    .join('')
    .replace(/(?:<br>)+$/, '');
}

export default function EssayTextEditor({
  value,
  html,
  placeholder,
  style,
  onChange,
  accessibilityLabel,
}: EssayTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastChangeRef = useRef<{ value: string; html?: string } | null>(null);
  const [toolbarPosition, setToolbarPosition] = useState<{ left: number; top: number } | null>(null);
  const flattenedStyle = StyleSheet.flatten(style) ?? {};
  const editorFontSize = typeof flattenedStyle.fontSize === 'number'
    ? Math.max(16, flattenedStyle.fontSize)
    : 16;

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (lastChangeRef.current?.value === value && lastChangeRef.current.html === html) return;

    const nextHtml = html ? sanitizeHtml(html) : plainTextToHtml(value);
    if (editor.innerHTML !== nextHtml) editor.innerHTML = nextHtml;
    lastChangeRef.current = { value, html };
  }, [value, html]);

  useEffect(() => {
    function handleSelectionChange() {
      updateToolbarPosition();
    }

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  });

  function commitChange() {
    const editor = editorRef.current;
    if (!editor) return;
    const safeHtml = sanitizeHtml(editor.innerHTML);
    const text = editor.innerText.replace(/\r\n/g, '\n');
    lastChangeRef.current = { value: text, html: safeHtml };
    onChange(text, safeHtml);
  }

  function updateToolbarPosition() {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.isCollapsed || !selection.rangeCount) {
      setToolbarPosition(null);
      return;
    }

    const range = selection.getRangeAt(0);
    if (!editor.contains(range.commonAncestorContainer)) {
      setToolbarPosition(null);
      return;
    }

    const selectionRect = range.getBoundingClientRect();
    const editorRect = editor.getBoundingClientRect();
    setToolbarPosition({
      left: Math.max(0, Math.min(selectionRect.left - editorRect.left, editorRect.width - 84)),
      top: Math.max(0, selectionRect.top - editorRect.top - 44),
    });
  }

  function applyFormat(format: InlineFormat) {
    document.execCommand(format, false);
    commitChange();
  }

  const editorStyle = {
    boxSizing: 'border-box',
    flex: flattenedStyle.flex ?? 1,
    minHeight: flattenedStyle.minHeight ?? 300,
    width: '100%',
    outline: 'none',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    color: flattenedStyle.color as string | undefined,
    fontFamily: flattenedStyle.fontFamily as string | undefined,
    fontSize: editorFontSize,
    lineHeight: flattenedStyle.lineHeight == null ? undefined : `${flattenedStyle.lineHeight}px`,
    fontWeight: flattenedStyle.fontWeight as string | undefined,
    fontStyle: flattenedStyle.fontStyle as string | undefined,
  };

  const toolbar = toolbarPosition
    ? createElement(
      'div',
      {
        role: 'toolbar',
        'aria-label': 'Text formatting',
        style: {
          position: 'absolute',
          zIndex: 2,
          left: toolbarPosition.left,
          top: toolbarPosition.top,
          display: 'flex',
          gap: 5,
          padding: 4,
          border: '1px solid #E8E3EF',
          borderRadius: 12,
          backgroundColor: '#FFFFFF',
          boxShadow: '0 4px 14px rgba(40,38,58,0.16)',
        },
      },
      createElement(
        'button',
        {
          type: 'button',
          'aria-label': 'Bold selected text',
          title: 'Bold',
          style: { ...toolbarButtonStyle, fontWeight: 800 },
          onMouseDown: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
          onClick: () => applyFormat('bold'),
        },
        'B',
      ),
      createElement(
        'button',
        {
          type: 'button',
          'aria-label': 'Italicize selected text',
          title: 'Italic',
          style: { ...toolbarButtonStyle, fontFamily: 'Georgia', fontStyle: 'italic' },
          onMouseDown: (event: MouseEvent<HTMLButtonElement>) => event.preventDefault(),
          onClick: () => applyFormat('italic'),
        },
        'I',
      ),
    )
    : null;

  return createElement(
    'div',
    { style: { position: 'relative', flex: 1, minHeight: 300, width: '100%' } },
    createElement('div', {
      ref: editorRef,
      role: 'textbox',
      'aria-label': accessibilityLabel,
      'aria-multiline': true,
      'aria-placeholder': placeholder,
      contentEditable: true,
      suppressContentEditableWarning: true,
      'data-essay-editor': true,
      style: editorStyle,
      onInput: commitChange,
      onMouseUp: updateToolbarPosition,
      onKeyUp: updateToolbarPosition,
      onPaste: (event: ClipboardEvent<HTMLDivElement>) => {
        event.preventDefault();
        document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
        commitChange();
      },
    }),
    value ? null : createElement('div', {
      'aria-hidden': true,
      style: {
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        color: '#8B8799',
        fontFamily: flattenedStyle.fontFamily as string | undefined,
        fontSize: editorFontSize,
      },
    }, placeholder),
    toolbar,
  );
}
