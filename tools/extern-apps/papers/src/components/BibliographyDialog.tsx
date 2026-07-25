import React, { useEffect, useState } from 'react';
import type { Paper } from '../types/paper';
import { paperToCslJson } from '../lib/arxiv';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface BibliographyDialogProps {
  papers: Paper[];
  selectedPaperIds: string[];
  onClose: () => void;
}

/* ------------------------------------------------------------------ */
/*  CSL Style list                                                     */
/* ------------------------------------------------------------------ */

const CSL_STYLES = [
  { id: 'apa', name: 'APA 7th edition' },
  { id: 'american-medical-association', name: 'AMA 11th edition' },
  { id: 'acs', name: 'ACS 2022' },
  { id: 'chicago-author-date', name: 'Chicago Manual of Style 18th ed. (author-date)' },
  { id: 'chicago-note-bibliography', name: 'Chicago Manual of Style 18th ed. (note-bibliography)' },
  { id: 'american-sociological-association', name: 'ASA 6th edition' },
  { id: 'harvard-cite-them-right', name: 'Cite Them Right 12th ed. (Harvard)' },
  { id: 'ieee', name: 'IEEE' },
  { id: 'modern-language-association', name: 'MLA 9th edition' },
  { id: 'nature', name: 'Nature' },
  { id: 'vancouver', name: 'Vancouver' },
  { id: 'gb-t-7714-2015-numeric', name: 'GB/T 7714-2015 (numeric, Chinese)' },
];

const LANGUAGES = [
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'zh-CN', name: 'Chinese (Simplified)' },
  { code: 'de-DE', name: 'German' },
  { code: 'fr-FR', name: 'French' },
  { code: 'es-ES', name: 'Spanish' },
  { code: 'ja-JP', name: 'Japanese' },
];

/* ------------------------------------------------------------------ */
/*  Fallback bibliography generator                                    */
/* ------------------------------------------------------------------ */

function generateFallbackBibliography(papers: Paper[], _style: string): string {
  // Simple APA-like fallback
  return papers
    .map((p) => {
      const authors = p.authors
        .map((a) => {
          const parts = a.trim().split(/\s+/);
          const last = parts[parts.length - 1];
          const initials = parts
            .slice(0, -1)
            .map((n) => n[0] + '.')
            .join(' ');
          return `${last}, ${initials}`;
        })
        .join(', ');
      const cleanId = p.identifier
        .replace(/^arXiv:/i, '')
        .replace(/v\d+$/, '');
      return `${authors} (${p.year}). ${p.title}. <em>${p.venue}</em>. https://doi.org/10.48550/arXiv.${cleanId}`;
    })
    .join('<br/><br/>');
}

/* ------------------------------------------------------------------ */
/*  HTML helpers                                                       */
/* ------------------------------------------------------------------ */

function stripHtml(html: string): string {
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || '';
}

function wrapInRtf(htmlContent: string): string {
  const plain = stripHtml(htmlContent);
  return `{\rtf1\ansi\deff0 {\fonttbl {\f0 Times New Roman;}}
\f0\fs24
${plain.replace(/\n/g, '\\par\n')}
}`;
}

/* ------------------------------------------------------------------ */
/*  BibliographyDialog component                                       */
/* ------------------------------------------------------------------ */

export const BibliographyDialog: React.FC<BibliographyDialogProps> = ({
  papers,
  selectedPaperIds,
  onClose,
}) => {
  const [selectedStyle, setSelectedStyle] = useState('apa');
  const [language, setLanguage] = useState('en-US');
  const [outputMode, setOutputMode] = useState<'citations' | 'bibliography'>('bibliography');
  const [outputMethod, setOutputMethod] = useState<'rtf' | 'html' | 'clipboard' | 'print'>('clipboard');
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  /* Escape key to close */
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  /* ---------------------------------------------------------------- */
  /*  citeproc-js integration                                           */
  /* ---------------------------------------------------------------- */

  useEffect(() => {
    let mounted = true;

    async function init() {
      setLoading(true);
      setUseFallback(false);

      const selectedPapers = papers.filter((p) => selectedPaperIds.includes(p.id));

      if (selectedPapers.length === 0) {
        setPreview('<p style="color:#999">No items selected.</p>');
        setLoading(false);
        return;
      }

      try {
        // Dynamic import of citeproc
        const CSL = await import('citeproc');

        // Fetch CSL style and locale
        const [styleRes, localeRes] = await Promise.all([
          fetch(
            `https://raw.githubusercontent.com/citation-style-language/styles/master/${selectedStyle}.csl`
          ),
          fetch(
            `https://raw.githubusercontent.com/citation-style-language/locales/master/locales-${language}.xml`
          ),
        ]);

        if (!styleRes.ok) throw new Error(`CSL style not found: ${selectedStyle}`);
        if (!localeRes.ok) throw new Error(`Locale not found: ${language}`);

        const styleXml = await styleRes.text();
        const localeXml = await localeRes.text();

        // Build item map from selected papers
        const itemMap: Record<string, any> = {};
        selectedPapers.forEach((p) => {
          itemMap[p.id] = paperToCslJson(p);
        });

        const sys = {
          retrieveLocale: (_l: string) => localeXml,
          retrieveItem: (id: string) => itemMap[id],
        };

        const engine = new CSL.default.Engine(sys, styleXml);
        engine.setOutputFormat(outputMethod === 'rtf' ? 'rtf' : 'html');

        if (mounted) {
          setUseFallback(false);

          // Generate preview
          engine.updateItems(selectedPaperIds);

          if (outputMode === 'bibliography') {
            const result = engine.makeBibliography();
            if (result && result[1]) {
              setPreview(result[1].join('\n'));
            } else {
              setPreview('<p style="color:#999">No bibliography generated.</p>');
            }
          } else {
            // Citations mode: generate citations for each item
            const citations: string[] = [];
            selectedPaperIds.forEach((id) => {
              try {
                const citation = {
                  citationID: `c-${id}`,
                  citationItems: [{ id }],
                  properties: { noteIndex: 0 },
                };
                const result = engine.appendCitationCluster(citation);
                if (result && result[0] && result[0][1]) {
                  citations.push(result[0][1]);
                }
              } catch {
                // skip problematic citations
              }
            });
            setPreview(citations.join('<br/>') || '<p style="color:#999">No citations generated.</p>');
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('citeproc init failed:', err);
        if (mounted) {
          setUseFallback(true);
          const fallbackHtml = generateFallbackBibliography(selectedPapers, selectedStyle);
          setPreview(fallbackHtml);
          setLoading(false);
        }
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, [selectedStyle, language, outputMode, outputMethod, papers, selectedPaperIds]);

  /* ---------------------------------------------------------------- */
  /*  Output actions                                                    */
  /* ---------------------------------------------------------------- */

  const handleCopyToClipboard = async () => {
    try {
      const plainText = stripHtml(preview);
      const htmlBlob = new Blob([preview], { type: 'text/html' });
      const plainBlob = new Blob([plainText], { type: 'text/plain' });

      const item = new ClipboardItem({
        'text/html': htmlBlob,
        'text/plain': plainBlob,
      });

      await navigator.clipboard.write([item]);
      alert('Copied to clipboard!');
    } catch {
      // Fallback for browsers that don't support ClipboardItem
      try {
        await navigator.clipboard.writeText(stripHtml(preview));
        alert('Copied as plain text!');
      } catch (err2) {
        console.error('Clipboard copy failed:', err2);
        alert('Failed to copy to clipboard.');
      }
    }
  };

  const handleSaveAsHtml = () => {
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Bibliography</title>
<style>
body { font-family: Georgia, serif; margin: 40px; line-height: 1.6; }
h1 { font-size: 18px; margin-bottom: 20px; }
.bibliography { margin-top: 20px; }
.bibliography p { margin-bottom: 12px; text-indent: -2em; padding-left: 2em; }
</style>
</head>
<body>
<h1>Bibliography</h1>
<div class="bibliography">
${preview}
</div>
</body>
</html>`;
    const blob = new Blob([fullHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bibliography.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveAsRtf = () => {
    const rtf = wrapInRtf(preview);
    const blob = new Blob([rtf], { type: 'application/rtf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bibliography.rtf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Bibliography</title>
        <style>
          body { font-family: Georgia, serif; margin: 40px; line-height: 1.6; }
          h1 { font-size: 18px; margin-bottom: 20px; }
          .bibliography { margin-top: 20px; }
          .bibliography p { margin-bottom: 12px; text-indent: -2em; padding-left: 2em; }
        </style>
      </head>
      <body>
        <h1>Bibliography</h1>
        <div class="bibliography">
          ${preview}
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleOutputAction = () => {
    switch (outputMethod) {
      case 'clipboard':
        handleCopyToClipboard();
        break;
      case 'html':
        handleSaveAsHtml();
        break;
      case 'rtf':
        handleSaveAsRtf();
        break;
      case 'print':
        handlePrint();
        break;
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                            */
  /* ---------------------------------------------------------------- */

  const selectedPapers = papers.filter((p) => selectedPaperIds.includes(p.id));
  const actionLabel =
    outputMethod === 'clipboard'
      ? 'Copy to Clipboard'
      : outputMethod === 'html'
      ? 'Save as HTML'
      : outputMethod === 'rtf'
      ? 'Save as RTF'
      : 'Print';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: 700,
          maxHeight: '85vh',
          backgroundColor: 'white',
          borderRadius: 6,
          boxShadow: '0 8px 32px rgba(0,0,0,0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid #e0e0e0',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#333' }}>
            Create Bibliography / Export
          </h2>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: 18,
              cursor: 'pointer',
              color: '#999',
              lineHeight: 1,
              padding: '2px 6px',
            }}
            aria-label="Close"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          {/* Left panel */}
          <div
            style={{
              width: '50%',
              padding: 16,
              borderRight: '1px solid #e0e0e0',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {/* Style list */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#666',
                  marginBottom: 6,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Citation Style
              </label>
              <div
                style={{
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {CSL_STYLES.map((style) => (
                  <div
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    style={{
                      padding: '6px 10px',
                      fontSize: 12,
                      cursor: 'pointer',
                      backgroundColor:
                        selectedStyle === style.id ? '#e8f0fe' : 'transparent',
                      color: selectedStyle === style.id ? '#1a73e8' : '#333',
                      borderLeft:
                        selectedStyle === style.id
                          ? '3px solid #1a73e8'
                          : '3px solid transparent',
                    }}
                  >
                    {style.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Language selector */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#666',
                  marginBottom: 6,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px',
                  fontSize: 12,
                  border: '1px solid #ddd',
                  borderRadius: 4,
                  backgroundColor: 'white',
                }}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Output Mode */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#666',
                  marginBottom: 6,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Output Mode
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="outputMode"
                    value="bibliography"
                    checked={outputMode === 'bibliography'}
                    onChange={() => setOutputMode('bibliography')}
                  />
                  Bibliography
                </label>
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="radio"
                    name="outputMode"
                    value="citations"
                    checked={outputMode === 'citations'}
                    onChange={() => setOutputMode('citations')}
                  />
                  Citations
                </label>
              </div>
            </div>

            {/* Output Method */}
            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#666',
                  marginBottom: 6,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                Output Method
              </label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {([
                  ['clipboard', 'Copy to Clipboard'],
                  ['html', 'Save as HTML'],
                  ['rtf', 'Save as RTF'],
                  ['print', 'Print'],
                ] as const).map(([value, label]) => (
                  <label
                    key={value}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="outputMethod"
                      value={value}
                      checked={outputMethod === value}
                      onChange={() => setOutputMethod(value)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Selection count */}
            <div
              style={{
                fontSize: 11,
                color: '#666',
                padding: '8px',
                backgroundColor: '#f5f5f5',
                borderRadius: 4,
              }}
            >
              {selectedPapers.length} item{selectedPapers.length !== 1 ? 's' : ''} selected
            </div>

            {useFallback && (
              <div
                style={{
                  fontSize: 11,
                  color: '#f9a825',
                  padding: '8px',
                  backgroundColor: '#fffde7',
                  borderRadius: 4,
                  border: '1px solid #f9a825',
                }}
              >
                <strong>Fallback mode:</strong> citeproc-js is unavailable. Using
                simplified formatting.
              </div>
            )}
          </div>

          {/* Right panel: Preview */}
          <div
            style={{
              width: '50%',
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <label
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: '#666',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Preview
            </label>
            <div
              style={{
                flex: 1,
                border: '1px solid #ddd',
                borderRadius: 4,
                padding: 12,
                overflowY: 'auto',
                fontSize: 13,
                lineHeight: 1.6,
                fontFamily: 'Georgia, "Times New Roman", serif',
                backgroundColor: '#fafafa',
              }}
              dangerouslySetInnerHTML={{ __html: preview }}
            />
            {loading && (
              <div style={{ fontSize: 11, color: '#999', textAlign: 'center' }}>
                Loading citation engine…
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
            padding: '12px 18px',
            borderTop: '1px solid #e0e0e0',
            backgroundColor: '#f8f9fa',
          }}
        >
          <button
            onClick={onClose}
            style={{
              padding: '6px 16px',
              fontSize: 12,
              border: '1px solid #ccc',
              borderRadius: 4,
              backgroundColor: 'white',
              cursor: 'pointer',
              color: '#333',
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleOutputAction}
            disabled={loading || selectedPapers.length === 0}
            style={{
              padding: '6px 16px',
              fontSize: 12,
              border: 'none',
              borderRadius: 4,
              backgroundColor: '#1a73e8',
              color: 'white',
              cursor: loading || selectedPapers.length === 0 ? 'not-allowed' : 'pointer',
              opacity: loading || selectedPapers.length === 0 ? 0.6 : 1,
            }}
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BibliographyDialog;
