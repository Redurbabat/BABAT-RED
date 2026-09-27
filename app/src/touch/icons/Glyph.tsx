import './Glyph.css'
import type { SVGProps } from 'react'

/**
 * The kit's own small glyph set: simple geometric strokes on a 24×24 grid,
 * drawn for this kit (no system symbols or icon fonts are copied).
 * Glyphs are decorative (`aria-hidden`); the control around them carries
 * the accessible name.
 */
const paths = {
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
