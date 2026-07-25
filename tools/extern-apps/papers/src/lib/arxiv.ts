import type { Paper } from '../types/paper';

/**
 * Extract the arXiv ID from a paper's identifier.
 * Strips the "arXiv:" prefix but keeps the version suffix (e.g. v1).
 * Examples:
 *   "arXiv:2605.30323"    → "2605.30323"
 *   "arXiv:2308.04075v1"  → "2308.04075v1"
 *   "2605.14710v1"        → "2605.14710v1"   (no prefix)
 */
export function arxivId(paper: Paper): string {
  return paper.identifier.replace(/^arXiv:/i, '').trim();
}

/**
 * Get the bare arXiv ID without version suffix.
 * Example: "2308.04075v1" → "2308.04075"
 */
export function bareArxivId(paper: Paper): string {
  return arxivId(paper).replace(/v\d+$/, '');
}

/**
 * Build the PDF URL for a paper.
 * Example: "https://arxiv.org/pdf/2308.04075"
 */
export function pdfUrl(paper: Paper): string {
  return `https://arxiv.org/pdf/${arxivId(paper)}`;
}

/**
 * Build the abstract page URL for a paper.
 * Example: "https://arxiv.org/abs/2308.04075"
 */
export function absUrl(paper: Paper): string {
  return `https://arxiv.org/abs/${arxivId(paper)}`;
}

/**
 * Build the arXiv DOI for a paper.
 * arXiv DOIs follow the pattern: 10.48550/arXiv.<bare_id>
 * Example: "10.48550/arXiv.2308.04075"
 */
export function arxivDoi(paper: Paper): string {
  return `10.48550/arXiv.${bareArxivId(paper)}`;
}

/**
 * Build the DOI resolver URL for a paper.
 * Example: "https://doi.org/10.48550/arXiv.2308.04075"
 */
export function doiUrl(paper: Paper): string {
  return `https://doi.org/${arxivDoi(paper)}`;
}

/**
 * Build the Google Scholar search URL for a paper.
 */
export function scholarUrl(paper: Paper): string {
  return `https://scholar.google.com/scholar?q=${encodeURIComponent(paper.title)}`;
}

/**
 * Parse an author string into CSL-JSON name parts.
 * "Bernhard Kerbl" → { family: "Kerbl", given: "Bernhard" }
 * "Tero Karras et al." → { family: "Karras", given: "Tero" }
 */
export function parseAuthorName(fullName: string): { family: string; given: string } {
  const trimmed = fullName.trim();
  // Remove "et al." suffix
  const clean = trimmed.replace(/\s+et\s+al\.?$/i, '').trim();
  const parts = clean.split(/\s+/);
  if (parts.length === 1) {
    return { family: parts[0], given: '' };
  }
  const family = parts[parts.length - 1];
  const given = parts.slice(0, parts.length - 1).join(' ');
  return { family, given };
}

/**
 * Convert a Paper to CSL-JSON format for citeproc-js.
 */
export function paperToCslJson(paper: Paper): Record<string, unknown> {
  return {
    id: paper.id,
    type: 'article',
    title: paper.title,
    author: paper.authors.map((a) => parseAuthorName(a)),
    issued: { 'date-parts': [[paper.year]] },
    'container-title': paper.venue || 'arXiv preprint',
    publisher: 'arXiv',
    DOI: arxivDoi(paper),
    URL: absUrl(paper),
    number: bareArxivId(paper),
    genre: 'Preprint',
    abstract: paper.abstract,
  };
}
