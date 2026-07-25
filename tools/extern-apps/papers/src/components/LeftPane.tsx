import React, { useMemo, useState } from 'react';
import type { Collection, Paper } from '../types/paper';
import {
  LibraryIcon,
  FolderIcon,
  PublicationsIcon,
  DuplicatesIcon,
  UnfiledIcon,
  TrashIcon,
  NewCollectionIcon,
} from './Icons';

interface LeftPaneProps {
  collections: Collection[];
  papers: Paper[];
  selectedCollectionId: string;
  onSelectCollection: (id: string) => void;
  activeTags: string[];
  onToggleTag: (tag: string) => void;
  // NEW:
  recentlyReadIds?: string[];
  categoryTags?: string[];
  activeCategoryTags?: string[];
  onToggleCategoryTag?: (tag: string) => void;
  onCreateCollection?: () => void;
  tagSelectorVisible?: boolean;
}

const TAG_COLORS: string[] = [
  '#a8d0f0', // light blue
  '#b8e0c8', // light green
  '#f5d0a8', // light orange
  '#d0b8f0', // light purple
  '#f0b8b8', // light red
  '#a8e0e0', // light teal
];

const CATEGORY_TAG_COLORS: Record<string, string> = {
  'Computer Science - Artificial Intelligence': 'var(--accent)',
  'Computer Science - Machine Learning': '#5aa469',
  'Statistics - Machine Learning': '#d4a373',
  'Computer Science - Computation and Language': '#9b72cf',
  'Computer Science - Computer Vision': '#e06c75',
  'Computer Science - Robotics': '#56b6c2',
};

function getTagColor(tag: string, allTags: string[]): string {
  const index = allTags.indexOf(tag) % TAG_COLORS.length;
  return TAG_COLORS[index] ?? 'var(--border)';
}

function getCategoryTagColor(tag: string): string {
  return CATEGORY_TAG_COLORS[tag] ?? 'var(--text-muted)';
}

const collectionIconMap: Record<string, React.FC<{ size?: number; className?: string; style?: React.CSSProperties }>> = {
  library: LibraryIcon,
  folder: FolderIcon,
  publications: PublicationsIcon,
  duplicates: DuplicatesIcon,
  unfiled: UnfiledIcon,
  trash: TrashIcon,
};

const ClockIcon: React.FC<{ size?: number; className?: string; style?: React.CSSProperties }> = ({
  size = 14,
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" className={className} style={style}>
    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.6" />
    <polyline points="8,4.5 8,8 10.5,9.5" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const FunnelIcon: React.FC<{ size?: number; className?: string; style?: React.CSSProperties }> = ({
  size = 12,
  className = '',
  style,
}) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none" className={className} style={style}>
    <path d="M1 2.5h10L7.5 6v4l-3 1.5V6L1 2.5z" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.6" />
  </svg>
);

export const LeftPane: React.FC<LeftPaneProps> = ({
  collections,
  papers,
  selectedCollectionId,
  onSelectCollection,
  activeTags,
  onToggleTag,
  // NEW props
  recentlyReadIds,
  categoryTags,
  activeCategoryTags,
  onToggleCategoryTag,
  onCreateCollection,
  tagSelectorVisible = true,
}) => {
  const [tagsCollapsed, setTagsCollapsed] = useState(false);
  const [categoryTagFilter, setCategoryTagFilter] = useState('');

  // Build collection counts from papers
  const collectionCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    // 'my-library' and 'all' show all papers count
    counts['my-library'] = papers.length;
    counts['all'] = papers.length;

    // Count per collection
    const collectionNames: Record<string, string> = {
      'llm-alignment': 'LLM Alignment',
      'diffusion-generative': 'Diffusion & Generative Models',
      'graph-neural': 'Graph Neural Networks',
      'multimodal': 'Multimodal Learning',
      'efficient-inference': 'Efficient Inference & Quantization',
    };

    Object.entries(collectionNames).forEach(([colId, colName]) => {
      counts[colId] = papers.filter((p) => p.collections.includes(colName)).length;
    });

    // System folders: 0 counts
    counts['publications'] = 0;
    counts['duplicates'] = 0;
    counts['unfiled'] = 0;
    counts['trash'] = 0;

    // Recently Read count
    counts['recently-read'] = recentlyReadIds?.length ?? 0;

    return counts;
  }, [papers, recentlyReadIds]);

  // Get all unique tags sorted
  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    papers.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));
    return Array.from(tagSet).sort();
  }, [papers]);

  // Compute category tag counts
  const categoryTagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    if (!categoryTags) return counts;
    categoryTags.forEach((tag) => {
      counts[tag] = papers.filter((p) => p.tags.includes(tag)).length;
    });
    return counts;
  }, [categoryTags, papers]);

  // Filtered category tags
  const filteredCategoryTags = useMemo(() => {
    if (!categoryTags) return [];
    if (!categoryTagFilter.trim()) return categoryTags;
    const lower = categoryTagFilter.toLowerCase();
    return categoryTags.filter((t) => t.toLowerCase().includes(lower));
  }, [categoryTags, categoryTagFilter]);

  // Split collections into main library, user collections, and system folders
  const mainLibrary = collections.find((c) => c.icon === 'library');
  const userCollections = collections.filter((c) => !c.isSystem && c.icon === 'folder');
  const systemFolders = collections.filter((c) => c.isSystem && c.icon !== 'library');

  const renderCollectionRow = (collection: Collection, level: number = 0) => {
    const isSelected = selectedCollectionId === collection.id;
    const isSystem = collection.isSystem ?? false;
    const IconComponent = collectionIconMap[collection.icon] ?? FolderIcon;
    const count = collectionCounts[collection.id] ?? 0;

    return (
      <div
        key={collection.id}
        onClick={() => onSelectCollection(collection.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 26,
          paddingLeft: 8 + level * 16,
          paddingRight: 8,
          cursor: 'pointer',
          background: isSelected ? 'var(--accent)' : 'transparent',
          color: isSelected ? 'var(--panel)' : isSystem ? '#777' : 'var(--text)',
          fontSize: 12,
          fontWeight: collection.icon === 'library' ? 600 : isSystem ? 400 : 400,
          userSelect: 'none',
          transition: 'background 0.05s',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLDivElement).style.background = 'var(--border)';
            (e.currentTarget as HTMLDivElement).style.color = 'var(--text)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLDivElement).style.background = 'transparent';
          } else {
            (e.currentTarget as HTMLDivElement).style.background = 'var(--accent)';
            (e.currentTarget as HTMLDivElement).style.color = 'var(--panel)';
          }
        }}
      >
        <IconComponent
          size={14}
          className={isSelected ? 'text-white' : ''}
          style={{
            color: isSelected ? 'var(--panel)' : isSystem ? 'var(--text-muted)' : 'var(--text-muted)',
            flexShrink: 0,
            marginRight: 5,
          }}
        />
        <span
          style={{
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          {collection.name}
        </span>
        <span
          style={{
            fontSize: 11,
            color: isSelected ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
            marginLeft: 6,
            flexShrink: 0,
          }}
        >
          {count > 0 ? count : ''}
        </span>
      </div>
    );
  };

  const renderRecentlyReadRow = () => {
    const isSelected = selectedCollectionId === 'recently-read';
    const count = recentlyReadIds?.length ?? 0;

    return (
      <div
        key="recently-read"
        onClick={() => onSelectCollection('recently-read')}
        style={{
          display: 'flex',
          alignItems: 'center',
          height: 26,
          paddingLeft: 24,
          paddingRight: 8,
          cursor: 'pointer',
          background: isSelected ? 'var(--accent)' : 'transparent',
          color: isSelected ? 'var(--panel)' : 'var(--text)',
          fontSize: 12,
          fontWeight: 400,
          userSelect: 'none',
          transition: 'background 0.05s',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLDivElement).style.background = 'var(--border)';
            (e.currentTarget as HTMLDivElement).style.color = 'var(--text)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLDivElement).style.background = 'transparent';
          } else {
            (e.currentTarget as HTMLDivElement).style.background = 'var(--accent)';
            (e.currentTarget as HTMLDivElement).style.color = 'var(--panel)';
          }
        }}
      >
        <ClockIcon
          size={14}
          style={{
            color: isSelected ? 'var(--panel)' : 'var(--text-muted)',
            flexShrink: 0,
            marginRight: 5,
          }}
        />
        <span
          style={{
            flex: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            minWidth: 0,
          }}
        >
          Recently Read
        </span>
        <span
          style={{
            fontSize: 11,
            color: isSelected ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
            marginLeft: 6,
            flexShrink: 0,
          }}
        >
          {count > 0 ? count : ''}
        </span>
      </div>
    );
  };

  const renderDivider = () => (
    <div style={{ height: 1, background: 'var(--toolbar-bg)', margin: '2px 0' }} />
  );

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--panel)',
        overflow: 'hidden',
      }}
    >
      {/* New Collection button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 8px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={() => onCreateCollection?.()}
          title="New Collection"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 22,
            height: 22,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            borderRadius: 3,
            padding: 0,
            color: 'var(--text-muted)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'var(--border)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
        >
          <NewCollectionIcon size={14} />
        </button>
      </div>

      {/* Collection Tree */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          paddingTop: 2,
          paddingBottom: 4,
        }}
      >
        {/* Main Library */}
        {mainLibrary && renderCollectionRow(mainLibrary)}

        {/* Recently Read — virtual collection */}
        {renderRecentlyReadRow()}

        {renderDivider()}

        {/* User Collections */}
        <div>
          {userCollections.map((col) => renderCollectionRow(col, 0))}
        </div>

        {renderDivider()}

        {/* System Folders */}
        <div>
          {systemFolders.map((col) => renderCollectionRow(col, 0))}
        </div>
      </div>

      {/* Tag Selector */}
      {tagSelectorVisible && (
      <div
        style={{
          borderTop: '1px solid var(--border)',
          maxHeight: '40%',
          display: 'flex',
          flexDirection: 'column',
          flexShrink: 0,
        }}
      >
        {/* Tag header */}
        <div
          onClick={() => setTagsCollapsed(!tagsCollapsed)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '4px 8px',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 600,
            color: 'var(--text-muted)',
            borderBottom: tagsCollapsed ? 'none' : '1px solid var(--toolbar-bg)',
            userSelect: 'none',
            background: 'var(--panel-alt)',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <FunnelIcon size={10} />
            Filter Tags
          </span>
          <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>
            {tagsCollapsed ? '▶' : '▼'} {(categoryTags ?? allTags).length}
          </span>
        </div>

        {!tagsCollapsed && (
          <>
            {/* Category tag filter search */}
            {categoryTags && categoryTags.length > 0 && (
              <div
                style={{
                  padding: '4px 8px',
                  borderBottom: '1px solid var(--toolbar-bg)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    background: 'var(--toolbar-bg)',
                    borderRadius: 3,
                    padding: '2px 6px',
                    gap: 4,
                  }}
                >
                  <FunnelIcon size={10} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Filter tags..."
                    value={categoryTagFilter}
                    onChange={(e) => setCategoryTagFilter(e.target.value)}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      outline: 'none',
                      fontSize: 11,
                      color: 'var(--text)',
                      flex: 1,
                      minWidth: 0,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Category Tags list */}
            <div
              style={{
                overflowY: 'auto',
                overflowX: 'hidden',
                padding: '4px 0',
                maxHeight: 250,
              }}
            >
              {categoryTags && categoryTags.length > 0 ? (
                // Render category tags
                filteredCategoryTags.map((tag) => {
                  const isActive = (activeCategoryTags ?? []).includes(tag);
                  const color = getCategoryTagColor(tag);
                  const count = categoryTagCounts[tag] ?? 0;
                  return (
                    <div
                      key={tag}
                      onClick={() => onToggleCategoryTag?.(tag)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '3px 10px 3px 12px',
                        cursor: 'pointer',
                        fontSize: 11,
                        color: isActive ? 'var(--text)' : 'var(--text-muted)',
                        background: isActive ? 'var(--panel-alt)' : 'transparent',
                        userSelect: 'none',
                        borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLDivElement).style.background = 'var(--toolbar-bg)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                        }
                      }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 2,
                          background: color,
                          flexShrink: 0,
                          display: 'inline-block',
                        }}
                      />
                      <span
                        style={{
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          minWidth: 0,
                        }}
                      >
                        {tag}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          color: isActive ? 'var(--text-muted)' : '#bbb',
                          flexShrink: 0,
                          marginLeft: 4,
                        }}
                      >
                        {count > 0 ? count : ''}
                      </span>
                      {isActive && (
                        <span style={{ fontSize: 10, color: 'var(--accent)', flexShrink: 0 }}>✓</span>
                      )}
                    </div>
                  );
                })
              ) : (
                // Fallback: render regular tags
                allTags.map((tag) => {
                  const isActive = activeTags.includes(tag);
                  const color = getTagColor(tag, allTags);
                  return (
                    <div
                      key={tag}
                      onClick={() => onToggleTag(tag)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '3px 10px 3px 12px',
                        cursor: 'pointer',
                        fontSize: 11,
                        color: isActive ? 'var(--text)' : 'var(--text-muted)',
                        background: isActive ? 'var(--panel-alt)' : 'transparent',
                        userSelect: 'none',
                        borderLeft: isActive ? '3px solid var(--accent)' : '3px solid transparent',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLDivElement).style.background = 'var(--toolbar-bg)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          (e.currentTarget as HTMLDivElement).style.background = 'transparent';
                        }
                      }}
                    >
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: 2,
                          background: color,
                          flexShrink: 0,
                          display: 'inline-block',
                        }}
                      />
                      <span
                        style={{
                          flex: 1,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tag}
                      </span>
                      {isActive && (
                        <span style={{ fontSize: 10, color: 'var(--accent)', flexShrink: 0 }}>✓</span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
      )}
    </div>
  );
};
