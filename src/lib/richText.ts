export function escapeHtml(text: string) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeRichTextHtml(html: string) {
  return html
    .replace(/<(script|style|iframe|object)\b[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '')
    .replace(/<(?!\/?(?:strong|b|em|i|br)\b)[^>]*>/gi, '')
    .replace(/<(\/?)\s*(strong|b|em|i|br)\b[^>]*>/gi, (_tag, closing: string, name: string) => {
      const normalizedName = name.toLowerCase();
      const safeName = normalizedName === 'b' ? 'strong' : normalizedName === 'i' ? 'em' : normalizedName;
      return `<${closing}${safeName}>`;
    });
}
