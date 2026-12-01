export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const slugifyHeading = (text: string): string =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');

export const extractTocAndInjectIds = (cleanHtml: string): { htmlWithIds: string; toc: TocItem[] } => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(cleanHtml, 'text/html');
  const headings = doc.querySelectorAll('h2, h3');

  const toc: TocItem[] = [];
  const usedIds = new Map<string, number>();

  headings.forEach((heading, index) => {
    const text = heading.textContent?.trim() || '';
    if (!text) return;

    const baseId = slugifyHeading(text) || `section-${index + 1}`;
    const count = usedIds.get(baseId) ?? 0;
    usedIds.set(baseId, count + 1);

    const uniqueId = count === 0 ? baseId : `${baseId}-${count}`;
    heading.id = uniqueId;
    heading.classList.add('scroll-mt-24'); // Tránh bị che bởi sticky navbar khi cuộn tới

    toc.push({
      id: uniqueId,
      text,
      level: heading.tagName === 'H2' ? 2 : 3,
    });
  });

  return {
    htmlWithIds: doc.body.innerHTML,
    toc,
  };
};