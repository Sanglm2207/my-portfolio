import sanitizeHtml from 'sanitize-html';

const TIPTAP_ALLOWED_TAGS: string[] = [
  'h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr',
  'strong', 'b', 'em', 'i', 'u', 's', 'mark',
  'blockquote', 'pre', 'code',
  'ul', 'ol', 'li',
  'a', 'img',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'div', 'span',
];

export const sanitizeTiptapContent = (dirtyHtml: string): string => {
  return sanitizeHtml(dirtyHtml, {
    allowedTags: TIPTAP_ALLOWED_TAGS,
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'class'],
      code: ['class'], // Giữ class language-* cho highlight.js / lowlight
      pre: ['class'],
      span: ['class', 'style'],
      div: ['class', 'data-type'],
      li: ['data-type', 'data-checked'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
    },
    allowedSchemes: ['http', 'https', 'data'],
  });
};

export const calculateReadingTime = (htmlContent: string): number => {
  const plainText = sanitizeHtml(htmlContent, { allowedTags: [], allowedAttributes: {} }).trim();
  if (!plainText) return 1;
  const wordCount = plainText.split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
};