import './Glyph.css'
import type { SVGProps } from 'react'

/**
 * The kit's own small glyph set: simple geometric strokes on a 24×24 grid,
 * drawn for this kit (no system symbols or icon fonts are copied).
 * Glyphs are decorative (`aria-hidden`); the control around them carries
 * the accessible name.
 */
const paths = {
  gear: (
    <>
      <circle cx="12" cy="12" r="7.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="15" rx="2" />
      <path d="M8 3.5v4M16 3.5v4M4 10h16M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  activity: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  person: (
    <>
      <circle cx="12" cy="7.5" r="3" />
      <path d="M5 21v-3a7 7 0 0 1 14 0v3" />
    </>
  ),
  shuffle: <path d="M3.5 6h3l11 12h3M16.5 14.5 20.5 18l-4 3M3.5 18h3l4-4.5M13.5 10l4-4h3M16.5 3l4 3-4 3.5" />,
  repeat: <path d="M4 9V7a3 3 0 0 1 3-3h12M16 2l3 2-3 3M20 15v2a3 3 0 0 1-3 3H5M8 17l-3 3 3 2" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  pencil: <path d="m4 15 11.5-11.5 5 5L9 20H4Zm9-9 5 5M4 15l5 5" />,
  bookmark: <path d="M6 3.5h12V21l-6-4-6 4Z" />,
  grid: (
    <>
      <rect x="4" y="4" width="6" height="6" rx="1" />
      <rect x="14" y="4" width="6" height="6" rx="1" />
      <rect x="4" y="14" width="6" height="6" rx="1" />
      <rect x="14" y="14" width="6" height="6" rx="1" />
    </>
  ),
  list: (
    <>
      <circle cx="4" cy="6" r="0.5" />
      <circle cx="4" cy="12" r="0.5" />
      <circle cx="4" cy="18" r="0.5" />
      <path d="M8 6h12M8 12h12M8 18h12" />
    </>
  ),
  sparkle: <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z" />,
  house: <path d="M3.5 10.5 12 3.5l8.5 7V20h-6v-6h-5v6h-6z" />,
  'book-open': (
    <>
      <path d="M12 6.8C9.5 4.8 6.5 4.4 3 5v13.2c3.5-.6 6.5-.2 9 1.8 2.5-2 5.5-2.4 9-1.8V5c-3.5-.6-6.5-.2-9 1.8Z" />
      <path d="M12 6.8V20" />
    </>
  ),
  brain: (
    <>
      <path d="M12 6.2a3.5 3.5 0 0 0-6.7 1.5A4.1 4.1 0 0 0 4.5 14a3.6 3.6 0 0 0 4.2 5.4A3.2 3.2 0 0 0 12 17.8" />
      <path d="M12 6.2a3.5 3.5 0 0 1 6.7 1.5 4.1 4.1 0 0 1 .8 6.3 3.6 3.6 0 0 1-4.2 5.4 3.2 3.2 0 0 1-3.3-1.6V6.2Z" />
      <path d="M8 9.5c1.4.1 2.2.8 2.5 2M16 9.5c-1.4.1-2.2.8-2.5 2M8.3 15c1.5-.2 2.3-.8 2.7-1.8M15.7 15c-1.5-.2-2.3-.8-2.7-1.8" />
    </>
  ),
  'chevron-right': <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  'chevron-left': <path d="M14.5 5.5 8 12l6.5 6.5" />,
  'chevron-down': <path d="M5.5 9.5 12 16l6.5-6.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  close: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  heart: (
    <path d="M12 19.5s-7-4.3-8.6-8.8C2.3 7.6 4.3 4.8 7.3 4.8c2 0 3.6 1.1 4.7 2.9 1.1-1.8 2.7-2.9 4.7-2.9 3 0 5 2.8 3.9 5.9C19 15.2 12 19.5 12 19.5Z" />
  ),
  star: <path d="m12 3.8 2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8Z" />,
  play: <path d="M8 5.2v13.6L18.6 12Z" data-fill="" />,
  pause: <path d="M7.5 5h3v14h-3zM13.5 5h3v14h-3z" data-fill="" />,
  'skip-back': <path d="M6.5 6v12M18 6.5 9.5 12l8.5 5.5Z" />,
  'skip-forward': <path d="M17.5 6v12M6 6.5l8.5 5.5L6 17.5Z" />,
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="5.8" />
      <path d="m15 15 4.8 4.8" />
    </>
  ),
  trash: <path d="M4.5 7h15M9.5 7V4.8h5V7M6.8 7l.9 12.2h8.6L17.2 7M10 10.5v5.5M14 10.5v5.5" />,
  archive: <path d="M4 5h16v4H4ZM5.5 9v10h13V9M10 13h4" />,
  flag: <path d="M6 20.5V4.5M6 4.5h11l-2.2 4 2.2 4H6" />,
  share: <path d="M12 3.5v11M8 7.2l4-3.7 4 3.7M6 11v8.5h12V11" />,
  more: (
    <>
      <circle cx="6" cy="12" r="1.4" data-fill="" />
      <circle cx="12" cy="12" r="1.4" data-fill="" />
      <circle cx="18" cy="12" r="1.4" data-fill="" />
    </>
  ),
  bell: <path d="M6.5 16.5v-5a5.5 5.5 0 0 1 11 0v5l1.5 2h-14ZM10 20.2a2.2 2.2 0 0 0 4 0" />,
  note: (
    <>
      <path d="M9 17.5V6.5l10-2v11" />
      <circle cx="6.8" cy="17.5" r="2.3" />
      <circle cx="16.8" cy="15.5" r="2.3" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  moon: <path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z" />,
  wifi: <path d="M3.5 9.5a12 12 0 0 1 17 0M6.5 12.7a7.6 7.6 0 0 1 11 0M9.5 15.8a3.4 3.4 0 0 1 5 0M12 19h.01" />,
  bolt: <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12Z" />,
} as const

export type GlyphName = keyof typeof paths

export interface GlyphProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  name: GlyphName
  /** Filled rendering (for heart / star / play etc.). */
  filled?: boolean
  size?: number
}

export function Glyph({ name, filled = false, size = 24, className, ...rest }: GlyphProps) {
  return (
    <svg
      className={className ? `ui-touch-glyph ${className}` : 'ui-touch-glyph'}
      data-filled={filled || undefined}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  )
}

export const glyphNames = Object.keys(paths) as GlyphName[]
