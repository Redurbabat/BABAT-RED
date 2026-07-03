export function extractHashtags(text: string): string[] {
  const tagRegex = /#([\w-]+)/g;
  const matches = text.match(tagRegex) || [];
  return [...new Set(matches.map((tag) => tag.substring(1).toLowerCase()))];
}

export function extractWikilinks(text: string): string[] {
  const linkRegex = /\[\[([^\]]+)\]\]/g;
  const matches = text.match(linkRegex) || [];
  return [...new Set(matches.map((link) => link.slice(2, -2)))];
}

export function extractKeywords(text: string, minLength: number = 3): string[] {
  const stopwords = new Set([
    'the',
    'a',
    'an',
    'and',
    'or',
    'but',
    'in',
    'on',
    'at',
    'to',
    'for',
    'of',
    'with',
    'by',
    'from',
    'is',
    'are',
    'was',
    'were',
    'be',
    'been',
    'being',
    'have',
    'has',
    'had',
    'do',
    'does',
    'did',
    'will',
    'would',
    'could',
    'should',
    'may',
    'might',
    'must',
    'can',
    'this',
    'that',
    'these',
    'those',
    'i',
    'you',
    'he',
    'she',
    'it',
    'we',
    'they',
    'what',
    'which',
    'who',
    'when',
    'where',
    'why',
    'how',
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length >= minLength && !stopwords.has(word));

  const frequency = new Map<string, number>();
  for (const word of words) {
    frequency.set(word, (frequency.get(word) || 0) + 1);
  }

  return Array.from(frequency.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}

export function extractEntities(text: string): string[] {
  const capitalizedWords = text.match(/\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b/g) || [];
  return [...new Set(capitalizedWords)];
}

export function extractEmail(text: string): string[] {
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
  return text.match(emailRegex) || [];
}

export function extractUrls(text: string): string[] {
  const urlRegex = /https?:\/\/[^\s]+/g;
  return text.match(urlRegex) || [];
}

export function extractPhoneNumbers(text: string): string[] {
  const phoneRegex = /(?:\+\d{1,3}[-.\s]?)?(?:\d{1,4}[-.\s]?){2,4}\d{1,4}/g;
  return text.match(phoneRegex) || [];
}

export function extractDates(text: string): string[] {
  const dateRegex = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}[/-]\d{1,2}[/-]\d{1,2}\b/g;
  return text.match(dateRegex) || [];
}

export function parseMarkdownHeader(text: string): { level: number; title: string }[] {
  const headerRegex = /^(#{1,6})\s+(.+)$/gm;
  const matches = text.match(headerRegex) || [];

  return matches.map((match) => {
    const headerMatch = match.match(/^(#{1,6})\s+(.+)$/);
    if (!headerMatch) {
      return { level: 0, title: '' };
    }
    return {
      level: headerMatch[1].length,
      title: headerMatch[2],
    };
  });
}

export function extractCodeBlocks(text: string): string[] {
  const codeRegex = /```(?:[\w-]+)?\n([\s\S]*?)```/g;
  const matches = text.match(codeRegex) || [];
  return matches.map((block) => {
    const content = block.match(/```(?:[\w-]+)?\n([\s\S]*?)```/);
    return content ? content[1] : '';
  });
}
