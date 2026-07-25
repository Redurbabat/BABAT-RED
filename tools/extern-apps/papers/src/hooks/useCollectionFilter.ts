import { useMemo } from 'react';
import type { Paper, SortField, SortDirection } from '../types/paper';
import { useDebounce } from './useDebounce';

export interface UseCollectionFilterParams {
  papers: Paper[];
  selectedCollectionId: string;
  activeTags: string[];
  searchQuery: string;
  sortState: {
    field: SortField;
    direction: SortDirection;
  };
}

const COLLECTION_ID_TO_NAME: Record<string, string> = {
  'llm-alignment': 'LLM Alignment',
  'diffusion-generative': 'Diffusion & Generative Models',
  'graph-neural': 'Graph Neural Networks',
  'multimodal': 'Multimodal Learning',
  'efficient-inference': 'Efficient Inference & Quantization',
};

function getCollectionNameFromId(collectionId: string): string | null {
  return COLLECTION_ID_TO_NAME[collectionId] ?? null;
}

export function useCollectionFilter({
  papers,
  selectedCollectionId,
  activeTags,
  searchQuery,
  sortState,
}: UseCollectionFilterParams): Paper[] {
  const debouncedSearch = useDebounce(searchQuery, 300);

  return useMemo(() => {
    let result = [...papers];

    // Filter by collection
    if (selectedCollectionId === 'all' || selectedCollectionId === 'my-library') {
      // result already contains all papers from [...papers] above — keep the copy
    } else {
      const collectionName = getCollectionNameFromId(selectedCollectionId);
      if (collectionName) {
        result = result.filter((paper) =>
          paper.collections.includes(collectionName)
        );
      }
    }

    // Filter by tags (AND logic - paper must have ALL active tags)
    if (activeTags.length > 0) {
      result = result.filter((paper) =>
        activeTags.every((tag) => paper.tags.includes(tag))
      );
    }

    // Search (case-insensitive across title, authors, abstract, tags)
    if (debouncedSearch.trim()) {
      const query = debouncedSearch.toLowerCase().trim();
      result = result.filter((paper) => {
        const inTitle = paper.title.toLowerCase().includes(query);
        const inAuthors = paper.authors.join(' ').toLowerCase().includes(query);
        const inAbstract = paper.abstract.toLowerCase().includes(query);
        const inTags = paper.tags.some((tag) =>
          tag.toLowerCase().includes(query)
        );
        return inTitle || inAuthors || inAbstract || inTags;
      });
    }

    // Sort
    result.sort((a, b) => {
      const { field, direction } = sortState;
      let comparison = 0;

      switch (field) {
        case 'title':
          comparison = a.title.localeCompare(b.title);
          break;
        case 'creator':
          comparison = (a.authors[0] ?? '').localeCompare(b.authors[0] ?? '');
          break;
        case 'year':
          comparison = a.year - b.year;
          break;
        default:
          comparison = 0;
      }

      return direction === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [papers, selectedCollectionId, activeTags, debouncedSearch, sortState]);
}
