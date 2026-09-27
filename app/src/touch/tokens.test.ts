// @vitest-environment node
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

type Rgba = [number, number, number, number]

function parseColor(text: string): Rgba {
  const hex = /^#([0-9a-f]{6})$/i.exec(text)
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)).concat(1) as Rgba
  const rgb = /^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)\s*(?:\/\s*([\d.]+))?\s*\)$/i.exec(text)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3]), rgb[4] === undefined ? 1 : Number(rgb[4])]
  throw new Error(`Unsupported colour ${text}`)
}

/** Reads `--ui-color-*: light-dark(<light>, <dark>)` pairs (hex or rgb with alpha) from tokens.css. */
function readColorTokens(css: string) {
  const tokens = new Map<string, { light: Rgba; dark: Rgba }>()
  for (const match of css.matchAll(/(--ui-color-[\w-]+):\s*light-dark\(\s*(#[0-9a-f]{6}|rgb\([^)]*\))\s*,\s*(#[0-9a-f]{6}|rgb\([^)]*\))\s*\)/gi)) {
    tokens.set(match[1], { light: parseColor(match[2]), dark: parseColor(match[3]) })
  }
  return tokens
}

/** Composites a translucent colour over an opaque one. */
function over([r, g, b, a]: Rgba, [br, bg, bb]: Rgba): Rgba {
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1]
}

function luminance([r, g, b]: Rgba) {
  const channel = (v: number) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

/** WCAG 2.x contrast ratio (colours must be opaque). */
function ratio(a: Rgba, b: Rgba) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export function contrast(a: string, b: string) {
  return ratio(parseColor(a), parseColor(b))
}

const css = readFileSync(join(import.meta.dirname, 'tokens.css'), 'utf8')
const colors = readColorTokens(css)

// [foreground, background (optionally "fill over base"), minimum ratio, why]
const pairs: Array<[string, string, number, string]> = [
  ['--ui-color-label', '--ui-color-bg', 7, 'body text on the page'],
  ['--ui-color-label', '--ui-color-surface', 7, 'body text in cells'],
  ['--ui-color-label', '--ui-color-surface-raised', 7, 'text in sheets/popovers'],
  ['--ui-color-label-secondary', '--ui-color-surface', 4.5, 'subtitles'],
  ['--ui-color-label-secondary', '--ui-color-bg', 4.5, 'section headers / footers'],
  ['--ui-color-label-secondary', '--ui-color-surface-raised', 4.5, 'secondary text in sheets'],
  ['--ui-color-label-tertiary', '--ui-color-surface', 3, 'chevrons, glyphs (non-text UI)'],
  ['--ui-color-label-tertiary', '--ui-color-bg', 3, 'chevrons, glyphs (non-text UI)'],
  ['--ui-color-label-tertiary', '--ui-color-surface-raised', 3, 'grabber, glyphs in sheets'],
  ['--ui-color-on-accent', '--ui-color-accent', 4.5, 'filled button label'],
  ['--ui-color-accent', '--ui-color-surface', 4.5, 'tinted button / link text'],
  ['--ui-color-accent', '--ui-color-bg', 4.5, 'links on the page'],
  ['--ui-color-accent', '--ui-color-accent-soft over --ui-color-surface', 4.5, 'tinted button in a card'],
  ['--ui-color-accent', '--ui-color-accent-soft over --ui-color-bg', 4.5, 'tinted button on the page'],
  ['--ui-color-accent', '--ui-color-accent-soft over --ui-color-surface-raised', 4.5, 'tinted button in a sheet'],
  ['--ui-color-focus', '--ui-color-bg', 3, 'focus ring (WCAG 1.4.11)'],
  ['--ui-color-focus', '--ui-color-surface', 3, 'focus ring (WCAG 1.4.11)'],
  ['--ui-color-focus', '--ui-color-surface-raised', 3, 'focus ring (WCAG 1.4.11)'],
  ['--ui-color-on-danger', '--ui-color-danger', 4.5, 'destructive button label'],
  ['--ui-color-danger', '--ui-color-surface', 4.5, 'destructive text action'],
  ['--ui-color-danger', '--ui-color-danger-soft over --ui-color-surface', 4.5, 'tinted destructive button'],
  ['--ui-color-danger', '--ui-color-danger-soft over --ui-color-bg', 4.5, 'tinted destructive button'],
  ['--ui-color-success', '--ui-color-surface', 3, 'status indicator'],
  ['--ui-color-warning', '--ui-color-surface', 3, 'status indicator'],
  ['--ui-color-info', '--ui-color-surface', 3, 'status indicator'],
]

function resolve(spec: string, mode: 'light' | 'dark'): Rgba {
  const [fill, base] = spec.split(' over ')
  const color = colors.get(fill)
  if (!color) throw new Error(`${fill} must be a light-dark(...) colour token`)
  if (!base) {
    expect(color[mode][3], `${fill} must be opaque to be used as a background`).toBe(1)
    return color[mode]
  }
  return over(color[mode], resolve(base, mode))
}

describe('contrast helper', () => {
  it('matches known WCAG values', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
  })
})

describe('colour tokens meet contrast minimums in both themes', () => {
  for (const [fg, bg, min, why] of pairs) {
    for (const mode of ['light', 'dark'] as const) {
      it(`${fg} on ${bg} (${mode}) ≥ ${min} — ${why}`, () => {
        expect(ratio(resolve(fg, mode), resolve(bg, mode))).toBeGreaterThanOrEqual(min)
      })
    }
  }
})
