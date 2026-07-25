export type PaperType =
  | 'journal-article'
  | 'conference-paper'
  | 'preprint'
  | 'newspaper-article'
  | 'book'
  | 'book-section'
  | 'document'
  | 'encyclopedia-article'
  | 'report'
  | 'standard'
  | 'podcast'
  | 'blog-post'
  | 'dictionary-entry'
  | 'map'
  | 'tv-broadcast'
  | 'radio-broadcast'
  | 'film'
  | 'email'
  | 'bill'
  | 'case'
  | 'statute'
  | 'hearing'
  | 'interview'
  | 'instant-message'
  | 'forum-post'
  | 'software'
  | 'video-recording'
  | 'manuscript'
  | 'dataset'
  | 'note';

export interface Paper {
  id: string;
  type: PaperType;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  volume?: string;
  issue?: string;
  pages?: string;
  identifier: string; // DOI or arXiv ID
  url: string;
  abstract: string;
  tags: string[];
  collections: string[];
  dateAdded: string; // ISO date string
  comment?: string;  // arXiv comment (optional)
}

export interface Collection {
  id: string;
  name: string;
  icon: 'library' | 'folder' | 'publications' | 'duplicates' | 'unfiled' | 'trash';
  children?: Collection[];
  isSystem?: boolean;
}

export type SortField = 'title' | 'creator' | 'year';
export type SortDirection = 'asc' | 'desc';

export interface SortState {
  field: SortField;
  direction: SortDirection;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  dateAdded: string;
  parentId?: string; // if attached to a paper
}

export interface Attachment {
  id: string;
  title: string;
  url: string;
  contentType: 'pdf' | 'snapshot' | 'file' | 'link' | 'web-link';
  parentId?: string;
  dateAdded: string;
}

export interface PaperWithChildren extends Paper {
  comment?: string;
  children?: (Note | Attachment)[];
}

export interface LibraryTab {
  id: string;
  type: 'library' | 'pdf';
  title: string;
  paperId?: string;
  pdfUrl?: string;
}

export const ITEM_TYPE_LABELS: Record<PaperType, string> = {
  'preprint': 'Preprint',
  'journal-article': 'Journal Article',
  'conference-paper': 'Conference Paper',
  'newspaper-article': 'Newspaper Article',
  'book': 'Book',
  'book-section': 'Book Section',
  'document': 'Document',
  'encyclopedia-article': 'Encyclopedia Article',
  'report': 'Report',
  'standard': 'Standard',
  'podcast': 'Podcast',
  'blog-post': 'Blog Post',
  'dictionary-entry': 'Dictionary Entry',
  'map': 'Map',
  'tv-broadcast': 'TV Broadcast',
  'radio-broadcast': 'Radio Broadcast',
  'film': 'Film',
  'email': 'Email',
  'bill': 'Bill',
  'case': 'Case',
  'statute': 'Statute',
  'hearing': 'Hearing',
  'interview': 'Interview',
  'instant-message': 'Instant Message',
  'forum-post': 'Forum Post',
  'software': 'Software',
  'video-recording': 'Video Recording',
  'manuscript': 'Manuscript',
  'dataset': 'Dataset',
  'note': 'Note',
};

export const ITEM_TYPE_LIST: PaperType[] = Object.keys(ITEM_TYPE_LABELS) as PaperType[];
