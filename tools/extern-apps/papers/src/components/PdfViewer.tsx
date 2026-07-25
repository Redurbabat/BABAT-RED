import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist';

// ── PDF.js worker ──────────────────────────────────────────────────────────
pdfjsLib.GlobalWorkerOptions.workerSrc =
  '//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// ── Types ──────────────────────────────────────────────────────────────────
interface PdfViewerProps {
  pdfUrl: string;
  title: string;
  onClose: () => void;
  paperId: string;
}

type Theme = 'light' | 'dark' | 'sepia';
type AnnotationTool = 'highlight' | 'underline' | 'note' | 'text' | 'area' | 'draw' | null;

interface Annotation {
  id: string;
  type: AnnotationTool;
  color: string;
  page: number;
  x: number;
  y: number;
  w: number;
  h: number;
  text?: string;
}

interface PageTextItem {
  page: number;
  text: string;
}

interface SearchMatch {
  page: number;
  start: number;
  end: number;
}

// ── Constants ──────────────────────────────────────────────────────────────
const ANNOTATION_COLORS = ['#ffeb3b', '#ff5252', '#4caf50', '#2196f3', '#ff9800', '#9c27b0', 'var(--panel)'];
const THUMB_WIDTH = 120;
const ZOOM_STEP = 25;
const MIN_ZOOM = 25;
const MAX_ZOOM = 400;
const PDF_PROXY = 'https://corsproxy.io/?';

// ── CORS-aware PDF loader ──────────────────────────────────────────────────
async function loadPdf(url: string): Promise<PDFDocumentProxy> {
  try {
    return await pdfjsLib.getDocument({ url, enableWebGL: true }).promise;
  } catch {
    try {
      return await pdfjsLib.getDocument({
        url: PDF_PROXY + encodeURIComponent(url),
        enableWebGL: true,
      }).promise;
    } catch {
      throw new Error('CORS blocked — cannot load PDF');
    }
  }
}

// ── SVG Icons (all existing icons preserved) ───────────────────────────────

const SidebarLeftIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    <line x1="10" y1="4" x2="13" y2="4" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="10" y1="7" x2="13" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="10" y1="10" x2="13" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
  </svg>
);

const ZoomOutIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    <line x1="10" y1="10" x2="13" y2="13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    <line x1="5" y1="7" x2="9" y2="7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

const ZoomInIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    <line x1="10" y1="10" x2="13" y2="13" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    <line x1="5" y1="7" x2="9" y2="7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    <line x1="7" y1="5" x2="7" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

const FitWidthIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="1.5" y="3" width="13" height="10" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
    <line x1="4" y1="8" x2="12" y2="8" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="4" y1="6" x2="12" y2="6" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
    <line x1="4" y1="10" x2="12" y2="10" stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
  </svg>
);

const AppearanceIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <text x="3" y="12" fontSize="11" fontWeight="bold" fontFamily="Arial, sans-serif" fill="currentColor" opacity="0.8">Aa</text>
  </svg>
);

const HeadphonesIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M3 9V7a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.7" strokeLinecap="round" />
    <rect x="2" y="8" width="3" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    <rect x="11" y="8" width="3" height="5" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
  </svg>
);

const UndoIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M4 6h5a4 4 0 0 1 4 4v0a4 4 0 0 1-4 4H7" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.7" strokeLinecap="round" />
    <polyline points="6,3 3,6 6,9" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const PageUpIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <polyline points="4,10 8,6 12,10" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
  </svg>
);

const PageDownIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <polyline points="4,6 8,10 12,6" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
  </svg>
);

const HighlightIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="6" width="12" height="6" rx="1" fill="currentColor" opacity="0.4" />
    <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
  </svg>
);

const UnderlineIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <line x1="2" y1="4" x2="14" y2="4" stroke="currentColor" strokeWidth="1.2" opacity="0.6" strokeLinecap="round" />
    <line x1="2" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="1.5" opacity="0.7" strokeLinecap="round" />
  </svg>
);

const StickyNoteIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="1" width="10" height="12" rx="1" fill="currentColor" opacity="0.5" />
    <polygon points="10,9 14,13 10,13" fill="currentColor" opacity="0.6" />
  </svg>
);

const TextIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <text x="3" y="12" fontSize="12" fontWeight="bold" fontFamily="Arial, sans-serif" fill="currentColor" opacity="0.8">T</text>
  </svg>
);

const AreaSelectIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.6" strokeDasharray="2,1" />
  </svg>
);

const DrawIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <path d="M3 13l2-6 4-4 4 4-4 4-6 2z" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.7" strokeLinejoin="round" />
    <line x1="9" y1="3" x2="12" y2="6" stroke="currentColor" strokeWidth="1.2" opacity="0.7" strokeLinecap="round" />
  </svg>
);

const SearchIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <circle cx="6" cy="6" r="4" stroke="currentColor" strokeWidth="1.3" fill="none" opacity="0.7" />
    <line x1="9" y1="9" x2="12" y2="12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
  </svg>
);

const SidebarRightIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
    <rect x="9" y="2" width="5" height="12" rx="1" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
    <line x1="3" y1="4" x2="6" y2="4" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="3" y1="7" x2="6" y2="7" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    <line x1="3" y1="10" x2="6" y2="10" stroke="currentColor" strokeWidth="1" opacity="0.5" />
  </svg>
);

const CloseIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <line x1="3" y1="3" x2="9" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="9" y1="3" x2="3" y2="9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const PrevMatchIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <polyline points="7,2 3,6 7,10" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const NextMatchIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 12 12" fill="none">
    <polyline points="5,2 9,6 5,10" stroke="currentColor" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ── Helper: debounce ───────────────────────────────────────────────────────
function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number) {
  let t: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

// ── Main Component ─────────────────────────────────────────────────────────

export const PdfViewer: React.FC<PdfViewerProps> = ({ pdfUrl, title, onClose }) => {
  // ── State ────────────────────────────────────────────────────────────────
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [theme, setTheme] = useState<Theme>('light');
  const [showLeftSidebar, setShowLeftSidebar] = useState(false);
  const [showRightSidebar, setShowRightSidebar] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchMatches, setSearchMatches] = useState<SearchMatch[]>([]);
  const [currentMatchIdx, setCurrentMatchIdx] = useState(-1);
  const [activeTool, setActiveTool] = useState<AnnotationTool>(null);
  const [annotationColor, setAnnotationColor] = useState('#ffeb3b');
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [iframeMode, setIframeMode] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [showAppearanceMenu, setShowAppearanceMenu] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ── Refs ─────────────────────────────────────────────────────────────────
  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const thumbCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const appearanceMenuRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const annotationOverlayRef = useRef<HTMLDivElement>(null);

  // Track which pages have been rendered at current zoom
  const renderedPages = useRef<Set<number>>(new Set());
  const pageTexts = useRef<PageTextItem[]>([]);

  // Annotation drag state
  const dragStart = useRef<{ x: number; y: number; page: number } | null>(null);
  const dragRect = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const [previewRect, setPreviewRect] = useState<{ x: number; y: number; w: number; h: number; page: number } | null>(null);

  // ── Theme backgrounds ────────────────────────────────────────────────────
  const themeBg: Record<Theme, string> = {
    light: 'var(--toolbar-bg)',
    dark: '#1a1a2e',
    sepia: '#f4ecd8',
  };

  // ── Load PDF on mount ────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    pageTexts.current = [];

    async function load() {
      try {
        const doc = await loadPdf(pdfUrl);
        if (!cancelled) {
          setPdf(doc);
          setTotalPages(doc.numPages);
          setCurrentPage(1);
          setIframeMode(false);
          // Extract text from all pages for search
          const texts: PageTextItem[] = [];
          for (let i = 1; i <= doc.numPages; i++) {
            try {
              const page = await doc.getPage(i);
              const textContent = await page.getTextContent();
              const pageText = textContent.items
                .map((item: unknown) => {
                  const str = (item as Record<string, unknown>).str;
                  return typeof str === 'string' ? str : '';
                })
                .join(' ');
              texts.push({ page: i, text: pageText });
              // Cleanup page proxy
              page.cleanup();
            } catch {
              texts.push({ page: i, text: '' });
            }
          }
          pageTexts.current = texts;
        }
      } catch {
        if (!cancelled) setIframeMode(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [pdfUrl]);

  // ── Render visible pages ─────────────────────────────────────────────────
  const renderPage = useCallback(
    async (pageNum: number) => {
      if (!pdf) return;
      const canvas = canvasRefs.current[pageNum - 1];
      if (!canvas) return;

      const page = await pdf.getPage(pageNum);
      const dpr = window.devicePixelRatio || 1;
      const scale = (zoom / 100) * dpr;
      const viewport = page.getViewport({ scale });

      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = `${viewport.width / dpr}px`;
      canvas.style.height = `${viewport.height / dpr}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;
      renderedPages.current.add(pageNum);
      page.cleanup();
    },
    [pdf, zoom]
  );

  // Re-render all pages when zoom changes
  useEffect(() => {
    if (!pdf || iframeMode) return;
    renderedPages.current.clear();
    // Render all pages at new zoom
    for (let i = 1; i <= totalPages; i++) {
      renderPage(i);
    }
  }, [zoom, pdf, iframeMode, totalPages, renderPage]);

  // Initial render when PDF loads
  useEffect(() => {
    if (!pdf || iframeMode) return;
    renderedPages.current.clear();
    for (let i = 1; i <= totalPages; i++) {
      renderPage(i);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pdf, iframeMode, totalPages]);

  // ── Render thumbnails ────────────────────────────────────────────────────
  useEffect(() => {
    if (!pdf || !showLeftSidebar) return;

    async function renderThumbs() {
      if (!pdf) return;
      for (let i = 1; i <= totalPages; i++) {
        const tCanvas = thumbCanvasRefs.current[i - 1];
        if (!tCanvas) continue;
        try {
          const page = await pdf.getPage(i);
          const scale = THUMB_WIDTH / page.getViewport({ scale: 1 }).width;
          const viewport = page.getViewport({ scale });
          tCanvas.width = viewport.width;
          tCanvas.height = viewport.height;
          const ctx = tCanvas.getContext('2d');
          if (ctx) {
            await page.render({ canvasContext: ctx, viewport }).promise;
          }
          page.cleanup();
        } catch {
          // ignore thumbnail render errors
        }
      }
    }
    renderThumbs();
  }, [pdf, showLeftSidebar, totalPages]);

  // ── Scroll tracking for current page ─────────────────────────────────────
  useEffect(() => {
    const container = containerRef.current;
    if (!container || iframeMode) return;

    const handleScroll = () => {
      const scrollTop = container.scrollTop;
      let closestPage = 1;
      let closestDist = Infinity;
      pageRefs.current.forEach((el, idx) => {
        if (!el) return;
        const dist = Math.abs(el.offsetTop - scrollTop);
        if (dist < closestDist) {
          closestDist = dist;
          closestPage = idx + 1;
        }
      });
      setCurrentPage(closestPage);
    };

    const debouncedScroll = debounce(handleScroll, 100);
    container.addEventListener('scroll', debouncedScroll);
    return () => container.removeEventListener('scroll', debouncedScroll);
  }, [iframeMode, totalPages]);

  // ── Zoom handlers ────────────────────────────────────────────────────────
  const handleZoomOut = useCallback(() => {
    setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  }, []);

  const handleZoomIn = useCallback(() => {
    setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  }, []);

  const handleFitWidth = useCallback(() => {
    const container = containerRef.current;
    if (!container || !pdf) return;
    // Calculate zoom to fit container width
    const containerWidth = container.clientWidth - 40; // padding
    pdf.getPage(1).then((page: PDFPageProxy) => {
      const viewport = page.getViewport({ scale: 1 });
      const newZoom = Math.round((containerWidth / viewport.width) * 100);
      setZoom(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom)));
      page.cleanup();
    });
  }, [pdf]);

  // ── Page navigation ──────────────────────────────────────────────────────
  const scrollToPage = useCallback((pageNum: number) => {
    const el = pageRefs.current[pageNum - 1];
    const container = containerRef.current;
    if (el && container) {
      container.scrollTop = el.offsetTop;
    }
  }, []);

  const handlePageUp = useCallback(() => {
    setCurrentPage((prev) => {
      const next = Math.max(1, prev - 1);
      scrollToPage(next);
      return next;
    });
  }, [scrollToPage]);

  const handlePageDown = useCallback(() => {
    setCurrentPage((prev) => {
      const next = Math.min(totalPages, prev + 1);
      scrollToPage(next);
      return next;
    });
  }, [totalPages, scrollToPage]);

  const handlePageInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val)) {
        const clamped = Math.max(1, Math.min(totalPages, val));
        setCurrentPage(clamped);
        scrollToPage(clamped);
      }
    },
    [totalPages, scrollToPage]
  );

  const handleThumbnailClick = useCallback(
    (pageNum: number) => {
      setCurrentPage(pageNum);
      scrollToPage(pageNum);
    },
    [scrollToPage]
  );

  // ── Search ───────────────────────────────────────────────────────────────
  const performSearch = useCallback(() => {
    if (!searchQuery.trim()) {
      setSearchMatches([]);
      setCurrentMatchIdx(-1);
      return;
    }
    const matches: SearchMatch[] = [];
    const regex = new RegExp(searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    pageTexts.current.forEach(({ page, text }) => {
      let m: RegExpExecArray | null;
      // Reset regex lastIndex
      regex.lastIndex = 0;
      while ((m = regex.exec(text)) !== null) {
        matches.push({ page, start: m.index, end: m.index + m[0].length });
      }
    });
    setSearchMatches(matches);
    setCurrentMatchIdx(matches.length > 0 ? 0 : -1);
    // Scroll to first match
    if (matches.length > 0) {
      setCurrentPage(matches[0].page);
      scrollToPage(matches[0].page);
    }
  }, [searchQuery, scrollToPage]);

  const handleNextMatch = useCallback(() => {
    if (searchMatches.length === 0) return;
    const next = (currentMatchIdx + 1) % searchMatches.length;
    setCurrentMatchIdx(next);
    const match = searchMatches[next];
    setCurrentPage(match.page);
    scrollToPage(match.page);
  }, [searchMatches, currentMatchIdx, scrollToPage]);

  const handlePrevMatch = useCallback(() => {
    if (searchMatches.length === 0) return;
    const prev = (currentMatchIdx - 1 + searchMatches.length) % searchMatches.length;
    setCurrentMatchIdx(prev);
    const match = searchMatches[prev];
    setCurrentPage(match.page);
    scrollToPage(match.page);
  }, [searchMatches, currentMatchIdx, scrollToPage]);

  // ── Annotation handlers ──────────────────────────────────────────────────
  const handleCycleColor = useCallback(() => {
    const idx = ANNOTATION_COLORS.indexOf(annotationColor);
    setAnnotationColor(ANNOTATION_COLORS[(idx + 1) % ANNOTATION_COLORS.length]);
  }, [annotationColor]);

  const handleToolClick = useCallback((tool: AnnotationTool) => {
    setActiveTool((prev) => (prev === tool ? null : tool));
  }, []);

  const handleUndoAnnotation = useCallback(() => {
    setAnnotations((prev) => prev.slice(0, -1));
  }, []);

  const handleThemeChange = useCallback((newTheme: Theme) => {
    setTheme(newTheme);
    setShowAppearanceMenu(false);
  }, []);

  const handleReadAloud = useCallback(() => {
    const synth = window.speechSynthesis;
    if (!synth) {
      setIsReading(false);
      return;
    }
    if (isReading) {
      synth.cancel();
      setIsReading(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(title);
      utterance.onend = () => setIsReading(false);
      synth.speak(utterance);
      setIsReading(true);
    }
  }, [isReading, title]);

  // ── Annotation drawing on overlay ────────────────────────────────────────
  const handleOverlayMouseDown = useCallback(
    (e: React.MouseEvent, pageNum: number) => {
      if (!activeTool) return;
      const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
      dragStart.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, page: pageNum };
    },
    [activeTool]
  );

  const handleOverlayMouseMove = useCallback(
    (e: React.MouseEvent, pageNum: number) => {
      if (!dragStart.current || dragStart.current.page !== pageNum) return;
      const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const startX = dragStart.current.x;
      const startY = dragStart.current.y;
      dragRect.current = {
        x: Math.min(startX, x),
        y: Math.min(startY, y),
        w: Math.abs(x - startX),
        h: Math.abs(y - startY),
      };
      setPreviewRect({ ...dragRect.current, page: pageNum });
    },
    []
  );

  const handleOverlayMouseUp = useCallback(
    (_e: React.MouseEvent, pageNum: number) => {
      if (!dragStart.current || dragStart.current.page !== pageNum) return;
      if (dragRect.current && dragRect.current.w > 5 && dragRect.current.h > 5) {
        const newAnn: Annotation = {
          id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          type: activeTool,
          color: annotationColor,
          page: pageNum,
          x: dragRect.current.x,
          y: dragRect.current.y,
          w: dragRect.current.w,
          h: dragRect.current.h,
          text: `${activeTool} on page ${pageNum}`,
        };
        setAnnotations((prev) => [...prev, newAnn]);
      }
      dragStart.current = null;
      dragRect.current = null;
      setPreviewRect(null);
    },
    [activeTool, annotationColor]
  );

  // ── Keyboard shortcuts ───────────────────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowSearch((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setShowSearch(false);
        setShowAppearanceMenu(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (appearanceMenuRef.current && !appearanceMenuRef.current.contains(e.target as Node)) {
        setShowAppearanceMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ── Computed styles ──────────────────────────────────────────────────────
  const isToolActive = (tool: AnnotationTool) => activeTool === tool;

  const themeFilter = useMemo(() => {
    switch (theme) {
      case 'dark':
        return 'invert(0.9) hue-rotate(180deg)';
      case 'sepia':
        return 'sepia(0.3)';
      default:
        return 'none';
    }
  }, [theme]);

  const toolButtonStyle = (tool: AnnotationTool): React.CSSProperties => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: 28,
    height: 28,
    border: isToolActive(tool) ? '1px solid var(--accent)' : '1px solid transparent',
    borderRadius: 3,
    background: isToolActive(tool) ? 'var(--row-hover)' : 'transparent',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: 0,
    position: 'relative',
  });

  // ── Iframe PDF URL with page anchor ──────────────────────────────────────
  const pdfUrlWithPage = `${pdfUrl}#page=${currentPage}`;

  // ── Toolbar button disabled state for iframe mode ────────────────────────
  const tbDisabled = iframeMode;
  const tbOpacity = (enabled: boolean) => (enabled ? 1 : 0.35);
  const tbCursor = (enabled: boolean) => (enabled ? 'pointer' : 'not-allowed');

  // ── Annotation overlay hint text ─────────────────────────────────────────
  const toolHint = activeTool
    ? `${activeTool.charAt(0).toUpperCase() + activeTool.slice(1)} tool active — Drag to draw annotation`
    : '';

  // ═════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═════════════════════════════════════════════════════════════════════════
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: themeBg[theme],
        overflow: 'hidden',
      }}
    >
      {/* ====== TOOLBAR ====== */}
      <div
        style={{
          height: 40,
          background: 'var(--bg)',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 6px',
          flexShrink: 0,
          gap: 2,
        }}
      >
        {/* Left group: sidebar toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderRight: '1px solid var(--border)',
            paddingRight: 4,
            height: 28,
          }}
        >
          <button
            onClick={() => setShowLeftSidebar((p) => !p)}
            title="Toggle sidebar"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: showLeftSidebar ? '1px solid var(--accent)' : '1px solid transparent',
              borderRadius: 3,
              background: showLeftSidebar ? 'var(--row-hover)' : 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <SidebarLeftIcon size={14} />
          </button>
        </div>

        {/* Middle group: zoom + appearance + undo */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderRight: '1px solid var(--border)',
            paddingRight: 4,
            height: 28,
          }}
        >
          <button
            onClick={handleZoomOut}
            title="Zoom out"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <ZoomOutIcon size={14} />
          </button>

          <button
            onClick={handleZoomIn}
            title="Zoom in"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <ZoomInIcon size={14} />
          </button>

          <button
            onClick={handleFitWidth}
            title="Fit width"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <FitWidthIcon size={14} />
          </button>

          {/* Appearance dropdown */}
          <div style={{ position: 'relative' }} ref={appearanceMenuRef}>
            <button
              onClick={() => setShowAppearanceMenu((p) => !p)}
              title="Appearance"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                border: showAppearanceMenu ? '1px solid var(--accent)' : '1px solid transparent',
                borderRadius: 3,
                background: showAppearanceMenu ? 'var(--row-hover)' : 'transparent',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <AppearanceIcon size={14} />
            </button>
            {showAppearanceMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: 2,
                  background: 'var(--panel)',
                  border: '1px solid var(--border)',
                  borderRadius: 4,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  zIndex: 100,
                  minWidth: 100,
                  padding: '4px 0',
                }}
              >
                {(['light', 'dark', 'sepia'] as Theme[]).map((t) => (
                  <button
                    key={t}
                    onClick={() => handleThemeChange(t)}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '6px 12px',
                      border: 'none',
                      background: theme === t ? 'var(--row-hover)' : 'transparent',
                      color: 'var(--text)',
                      fontSize: 12,
                      cursor: 'pointer',
                      textAlign: 'left',
                      fontFamily: 'inherit',
                      textTransform: 'capitalize',
                    }}
                    onMouseEnter={(e) => {
                      if (theme !== t) e.currentTarget.style.background = 'var(--toolbar-bg)';
                    }}
                    onMouseLeave={(e) => {
                      if (theme !== t) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    {t === 'light' && 'Light'}
                    {t === 'dark' && 'Dark'}
                    {t === 'sepia' && 'Sepia'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Read aloud */}
          <button
            onClick={handleReadAloud}
            title={isReading ? 'Stop reading' : 'Read aloud'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: isReading ? '1px solid var(--accent)' : '1px solid transparent',
              borderRadius: 3,
              background: isReading ? 'var(--row-hover)' : 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 0,
              opacity: window.speechSynthesis ? 1 : 0.4,
            }}
          >
            <HeadphonesIcon size={14} />
          </button>

          {/* Undo — remove last annotation */}
          <button
            onClick={handleUndoAnnotation}
            title="Undo last annotation"
            disabled={annotations.length === 0}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: annotations.length > 0 ? 'pointer' : 'not-allowed',
              padding: 0,
              opacity: annotations.length > 0 ? 1 : 0.35,
            }}
          >
            <UndoIcon size={14} />
          </button>
        </div>

        {/* Page navigation */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderRight: '1px solid var(--border)',
            paddingRight: 4,
            height: 28,
          }}
        >
          <button
            onClick={handlePageUp}
            title="Page up"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <PageUpIcon size={14} />
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              fontSize: 12,
              color: 'var(--text-muted)',
              fontFamily: 'inherit',
            }}
          >
            <input
              type="text"
              value={currentPage}
              onChange={handlePageInputChange}
              disabled={tbDisabled}
              style={{
                width: 36,
                height: 22,
                border: '1px solid var(--border)',
                borderRadius: 2,
                textAlign: 'center',
                fontSize: 12,
                fontFamily: 'inherit',
                outline: 'none',
                padding: 0,
                opacity: tbOpacity(!tbDisabled),
              }}
            />
            <span>/</span>
            <span style={{ minWidth: 24, textAlign: 'center' }}>{totalPages}</span>
          </div>

          <button
            onClick={handlePageDown}
            title="Page down"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <PageDownIcon size={14} />
          </button>

          {/* Zoom % display */}
          <span
            style={{
              fontSize: 11,
              color: 'var(--text-muted)',
              minWidth: 34,
              textAlign: 'center',
              marginLeft: 4,
            }}
          >
            {zoom}%
          </span>
        </div>

        {/* Annotation tools */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            borderRight: '1px solid var(--border)',
            paddingRight: 4,
            height: 28,
          }}
        >
          {[
            { tool: 'highlight' as AnnotationTool, icon: <HighlightIcon size={14} />, label: 'Highlight' },
            { tool: 'underline' as AnnotationTool, icon: <UnderlineIcon size={14} />, label: 'Underline' },
            { tool: 'note' as AnnotationTool, icon: <StickyNoteIcon size={14} />, label: 'Note' },
            { tool: 'text' as AnnotationTool, icon: <TextIcon size={14} />, label: 'Text' },
            { tool: 'area' as AnnotationTool, icon: <AreaSelectIcon size={14} />, label: 'Area select' },
            { tool: 'draw' as AnnotationTool, icon: <DrawIcon size={14} />, label: 'Draw' },
          ].map(({ tool, icon, label }) => (
            <button
              key={tool}
              onClick={() => handleToolClick(tool)}
              title={label}
              disabled={tbDisabled}
              style={{
                ...toolButtonStyle(tool),
                cursor: tbCursor(!tbDisabled),
                opacity: tbOpacity(!tbDisabled),
              }}
            >
              {icon}
              {isToolActive(tool) && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    background: annotationColor,
                    border: '1px solid rgba(0,0,0,0.2)',
                  }}
                />
              )}
            </button>
          ))}

          {/* Color picker */}
          <button
            onClick={handleCycleColor}
            title="Cycle annotation color"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 20,
              height: 20,
              border: '1px solid var(--border)',
              borderRadius: '50%',
              background: annotationColor,
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              marginLeft: 2,
              opacity: tbOpacity(!tbDisabled),
            }}
          />
        </div>

        {/* Right group: search + right sidebar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft: 'auto' }}>
          <button
            onClick={() => setShowSearch((p) => !p)}
            title="Find in document"
            disabled={tbDisabled}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: showSearch ? '1px solid var(--accent)' : '1px solid transparent',
              borderRadius: 3,
              background: showSearch ? 'var(--row-hover)' : 'transparent',
              color: 'var(--text-muted)',
              cursor: tbCursor(!tbDisabled),
              padding: 0,
              opacity: tbOpacity(!tbDisabled),
            }}
          >
            <SearchIcon size={14} />
          </button>

          <button
            onClick={() => setShowRightSidebar((p) => !p)}
            title="Toggle annotations panel"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: showRightSidebar ? '1px solid var(--accent)' : '1px solid transparent',
              borderRadius: 3,
              background: showRightSidebar ? 'var(--row-hover)' : 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <SidebarRightIcon size={14} />
          </button>

          {/* Close PDF */}
          <button
            onClick={onClose}
            title="Close PDF"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              border: '1px solid transparent',
              borderRadius: 3,
              background: 'transparent',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 0,
              marginLeft: 2,
            }}
          >
            <CloseIcon size={12} />
          </button>
        </div>
      </div>

      {/* ====== SEARCH BAR ====== */}
      {showSearch && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '4px 10px',
            background: 'var(--panel)',
            borderBottom: '1px solid var(--border)',
            flexShrink: 0,
          }}
        >
          <SearchIcon size={13} />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search in document..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') performSearch();
            }}
            style={{
              flex: 1,
              height: 24,
              border: '1px solid var(--border)',
              borderRadius: 3,
              padding: '0 8px',
              fontSize: 12,
              fontFamily: 'inherit',
              outline: 'none',
            }}
          />
          <button
            onClick={performSearch}
            style={{
              padding: '3px 10px',
              border: '1px solid var(--border)',
              borderRadius: 3,
              background: 'var(--bg)',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: 11,
              fontFamily: 'inherit',
            }}
          >
            Find
          </button>
          {searchMatches.length > 0 && (
            <>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                {currentMatchIdx + 1} / {searchMatches.length}
              </span>
              <button
                onClick={handlePrevMatch}
                title="Previous match"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  border: '1px solid var(--border)',
                  borderRadius: 3,
                  background: 'var(--bg)',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <PrevMatchIcon size={10} />
              </button>
              <button
                onClick={handleNextMatch}
                title="Next match"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 22,
                  height: 22,
                  border: '1px solid var(--border)',
                  borderRadius: 3,
                  background: 'var(--bg)',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: 0,
                }}
              >
                <NextMatchIcon size={10} />
              </button>
            </>
          )}
          <button
            onClick={() => {
              setShowSearch(false);
              setSearchQuery('');
              setSearchMatches([]);
              setCurrentMatchIdx(-1);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '2px 6px',
              fontSize: 12,
            }}
          >
            <CloseIcon size={10} />
          </button>
        </div>
      )}

      {/* ====== MAIN CONTENT AREA ====== */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* ── Left sidebar: thumbnails ── */}
        {showLeftSidebar && (
          <div
            style={{
              width: 150,
              background: '#2a2a2a',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                padding: '8px 12px',
                color: 'var(--border)',
                fontSize: 11,
                fontWeight: 600,
                borderBottom: '1px solid var(--text)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Pages
            </div>
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '8px',
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                alignItems: 'center',
              }}
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handleThumbnailClick(page)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    background: 'none',
                    border: currentPage === page ? '1px solid var(--accent)' : '1px solid transparent',
                    borderRadius: 3,
                    padding: '4px',
                    cursor: 'pointer',
                    color: 'var(--border)',
                    fontFamily: 'inherit',
                    width: '100%',
                  }}
                >
                  <canvas
                    ref={(el) => { thumbCanvasRefs.current[page - 1] = el; }}
                    style={{
                      width: THUMB_WIDTH,
                      maxWidth: '100%',
                      borderRadius: 2,
                      background: currentPage === page ? '#3a3a4a' : 'var(--text)',
                    }}
                  />
                  <span style={{ fontSize: 10 }}>p. {page}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Center: PDF pages or iframe ── */}
        <div
          ref={containerRef}
          style={{
            flex: 1,
            overflow: 'auto',
            background: 'var(--text)',
            position: 'relative',
          }}
        >
          {isLoading ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
                color: 'var(--text-muted)',
                fontSize: 14,
              }}
            >
              Loading PDF...
            </div>
          ) : iframeMode ? (
            /* ── Iframe fallback ── */
            iframeError ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 12,
                  color: 'var(--text-muted)',
                  fontSize: 14,
                  height: '100%',
                }}
              >
                <p>Unable to load PDF.</p>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent)', textDecoration: 'underline' }}
                >
                  Open in new tab
                </a>
              </div>
            ) : (
              <iframe
                ref={iframeRef}
                src={pdfUrlWithPage}
                title={title}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  display: 'block',
                }}
                onError={() => setIframeError(true)}
              />
            )
          ) : (
            /* ── PDF.js canvas rendering ── */
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '20px 0',
                gap: 16,
                filter: themeFilter,
              }}
            >
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                <div
                  key={pageNum}
                  ref={(el) => { pageRefs.current[pageNum - 1] = el; }}
                  style={{
                    position: 'relative',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                    background: 'var(--panel)',
                  }}
                >
                  <canvas
                    ref={(el) => { canvasRefs.current[pageNum - 1] = el; }}
                  />
                  {/* Annotation overlay */}
                  <div
                    ref={annotationOverlayRef}
                    onMouseDown={(e) => handleOverlayMouseDown(e, pageNum)}
                    onMouseMove={(e) => handleOverlayMouseMove(e, pageNum)}
                    onMouseUp={(e) => handleOverlayMouseUp(e, pageNum)}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      cursor: activeTool ? 'crosshair' : 'default',
                      zIndex: 10,
                    }}
                  >
                    {/* Rendered annotations */}
                    {annotations
                      .filter((a) => a.page === pageNum)
                      .map((ann) => (
                        <div
                          key={ann.id}
                          style={{
                            position: 'absolute',
                            left: ann.x,
                            top: ann.y,
                            width: ann.w,
                            height: ann.h,
                            background:
                              ann.type === 'highlight'
                                ? ann.color + '66'
                                : ann.type === 'underline'
                                  ? 'transparent'
                                  : ann.color + '33',
                            border:
                              ann.type === 'underline'
                                ? `2px solid ${ann.color}`
                                : ann.type === 'area'
                                  ? `1px dashed ${ann.color}`
                                  : 'none',
                            borderBottom:
                              ann.type === 'underline' ? `3px solid ${ann.color}` : undefined,
                            borderRadius: ann.type === 'note' ? 2 : 0,
                            pointerEvents: 'none',
                            mixBlendMode: ann.type === 'highlight' ? 'multiply' : 'normal',
                          }}
                          title={ann.text}
                        />
                      ))}
                    {/* Preview rect while dragging */}
                    {previewRect && previewRect.page === pageNum && (
                      <div
                        style={{
                          position: 'absolute',
                          left: previewRect.x,
                          top: previewRect.y,
                          width: previewRect.w,
                          height: previewRect.h,
                          background: annotationColor + '44',
                          border: `1px dashed ${annotationColor}`,
                          pointerEvents: 'none',
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Annotation tool hint */}
          {activeTool && !iframeMode && (
            <div
              style={{
                position: 'absolute',
                bottom: 12,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(0,0,0,0.75)',
                color: 'var(--panel)',
                padding: '6px 14px',
                borderRadius: 4,
                fontSize: 12,
                pointerEvents: 'none',
                zIndex: 50,
                whiteSpace: 'nowrap',
              }}
            >
              {toolHint}
            </div>
          )}
        </div>

        {/* ── Right sidebar: annotations list ── */}
        {showRightSidebar && (
          <div
            style={{
              width: 220,
              background: 'var(--panel)',
              borderLeft: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <div
              style={{
                padding: '8px 12px',
                color: 'var(--text)',
                fontSize: 11,
                fontWeight: 600,
                borderBottom: '1px solid var(--border)',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>Annotations</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>{annotations.length}</span>
            </div>
            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: '8px',
              }}
            >
              {annotations.length === 0 ? (
                <div
                  style={{
                    color: 'var(--text-muted)',
                    fontSize: 12,
                    textAlign: 'center',
                    padding: '20px 8px',
                  }}
                >
                  No annotations yet.
                  <br />
                  Select a tool and drag on the page to create one.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {annotations.map((ann) => (
                    <div
                      key={ann.id}
                      onClick={() => {
                        setCurrentPage(ann.page);
                        scrollToPage(ann.page);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '6px 8px',
                        borderRadius: 3,
                        background: '#f8f8f8',
                        fontSize: 11,
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        borderLeft: `3px solid ${ann.color}`,
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center' }}>
                        {ann.type === 'highlight' && <HighlightIcon size={12} />}
                        {ann.type === 'underline' && <UnderlineIcon size={12} />}
                        {ann.type === 'note' && <StickyNoteIcon size={12} />}
                        {ann.type === 'text' && <TextIcon size={12} />}
                        {ann.type === 'area' && <AreaSelectIcon size={12} />}
                        {ann.type === 'draw' && <DrawIcon size={12} />}
                      </span>
                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {ann.text || ann.type}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 10, flexShrink: 0 }}>
                        p.{ann.page}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
