import { afterEach, describe, expect, it } from 'vitest'
import { Glyph, glyphNames, type GlyphName, type GlyphProps } from './Glyph'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
})

function draw(name: GlyphName, props: Partial<GlyphProps> = {}) {
  const view = render(<Glyph name={name} {...props} />)
  cleanup = view.unmount
  return view.container.querySelector('svg')!
}

const SHAPES = 'path, circle, ellipse, rect, line, polyline, polygon'

/** Names apps already use: renaming one breaks them. */
const EXISTING = [
  'chevron-right', 'chevron-left', 'chevron-down', 'plus', 'minus', 'check', 'close', 'heart', 'star', 'play', 'pause',
  'skip-back', 'skip-forward', 'search', 'trash', 'archive', 'flag', 'share', 'more', 'bell', 'note', 'info', 'sun',
  'moon', 'wifi', 'bolt',
]
/** The common app glyphs the field tests were missing (tab bars, settings, media, editing). */
const COMMON = [
  'gear', 'calendar', 'activity', 'person', 'house', 'shuffle', 'repeat', 'clock', 'pencil', 'bookmark', 'grid', 'list',
  'sparkle',
]

/** Every point a path's data names (end and control points, arc end points), in absolute coordinates. */
function pathPoints(d: string): Array<[number, number]> {
  const tokens = d.match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g) ?? []
  const arity: Record<string, number> = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7 }
  const points: Array<[number, number]> = []
  let [i, x, y, sx, sy, cmd] = [0, 0, 0, 0, 0, '']
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) cmd = tokens[i++]
    const lower = cmd.toLowerCase()
    const relative = cmd === lower
    if (lower === 'z') {
      ;[x, y, cmd] = [sx, sy, '']
      continue
    }
    if (!(lower in arity)) throw new Error(`unreadable path data: ${d}`)
    const args = tokens.slice(i, i + arity[lower]).map(Number)
    i += arity[lower]
    if (args.length < arity[lower] || args.some(Number.isNaN)) throw new Error(`unreadable path data: ${d}`)
    const [ox, oy] = relative ? [x, y] : [0, 0]
    if (lower === 'h') x = ox + args[0]
    else if (lower === 'v') y = oy + args[0]
    else if (lower === 'a') [x, y] = [ox + args[5], oy + args[6]]
    else {
      for (let k = 0; k < args.length; k += 2) points.push([ox + args[k], oy + args[k + 1]])
      ;[x, y] = points[points.length - 1]
    }
    // Moveto already added its point above; only drawing commands repeat their endpoint.
    if (lower !== 'm') points.push([x, y])
    if (lower === 'm') [sx, sy, cmd] = [x, y, relative ? 'l' : 'L'] // pairs after a moveto are linetos
  }
  return points
}

/** Extent of a shape's geometry (without the stroke). */
function extent(shape: Element): Array<[number, number]> {
  const n = (attribute: string) => Number(shape.getAttribute(attribute) ?? 0)
  switch (shape.tagName.toLowerCase()) {
    case 'path':
      return pathPoints(shape.getAttribute('d') ?? '')
    case 'circle':
      return [
        [n('cx') - n('r'), n('cy') - n('r')],
        [n('cx') + n('r'), n('cy') + n('r')],
      ]
    case 'rect':
      return [
        [n('x'), n('y')],
        [n('x') + n('width'), n('y') + n('height')],
      ]
    default:
      throw new Error(`no extent for <${shape.tagName}>`)
  }
}

describe('glyphNames', () => {
  it('lists every glyph once, in kebab-case', () => {
    expect(glyphNames.length).toBeGreaterThanOrEqual(EXISTING.length + COMMON.length)
    expect(new Set(glyphNames).size).toBe(glyphNames.length)
    for (const name of glyphNames) expect(name).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/)
  })

  it('keeps every existing name and has the common app glyphs', () => {
    expect(glyphNames).toEqual(expect.arrayContaining(EXISTING))
    expect(glyphNames).toEqual(expect.arrayContaining(COMMON))
  })
})

describe('Glyph', () => {
  it.each(glyphNames)('%s: a decorative 24-grid svg with at least one shape', (name) => {
    const svg = draw(name)
    expect(svg.getAttribute('class')).toBe('ui-touch-glyph')
    expect(svg.getAttribute('viewBox')).toBe('0 0 24 24')
    expect(svg.getAttribute('aria-hidden')).toBe('true')
    expect(svg.getAttribute('focusable')).toBe('false')
    expect(svg.getAttribute('width')).toBe('24')
    expect(svg.querySelectorAll(SHAPES).length).toBeGreaterThan(0)
  })

  it.each(glyphNames)('%s: drawn in the shared stroke, inside the grid (room for the 2 px stroke)', (name) => {
    const svg = draw(name)
    for (const shape of svg.querySelectorAll(SHAPES)) {
      // One stroke for the whole set: no shape sets its own width, caps or joins.
      expect(shape.getAttribute('stroke-width')).toBeNull()
      expect(shape.getAttribute('stroke-linecap')).toBeNull()
      expect(shape.getAttribute('stroke-linejoin')).toBeNull()
      for (const [x, y] of extent(shape)) {
        expect(x, `${name} x`).toBeGreaterThanOrEqual(2)
        expect(x, `${name} x`).toBeLessThanOrEqual(22)
        expect(y, `${name} y`).toBeGreaterThanOrEqual(2)
        expect(y, `${name} y`).toBeLessThanOrEqual(22)
      }
    }
  })

  it('size, filled and className', () => {
    const svg = draw('heart', { size: 20, filled: true, className: 'mine' })
    expect(svg.getAttribute('width')).toBe('20')
    expect(svg.getAttribute('height')).toBe('20')
    expect(svg.hasAttribute('data-filled')).toBe(true)
    expect(svg.getAttribute('class')).toBe('ui-touch-glyph mine')
  })

  it('the path reader used above resolves relative, implicit and closing commands', () => {
    expect(pathPoints('M2 3h4v5l1 1 2 2ZM10 10a2 2 0 0 1 4 0z')).toEqual([
      [2, 3],
      [6, 3],
      [6, 8],
      [7, 9],
      [7, 9],
      [9, 11],
      [9, 11],
      [10, 10],
      [14, 10],
    ])
    expect(pathPoints('m1 1 2 2c1 0 1 1 1 1')).toEqual([
      [1, 1],
      [3, 3],
      [3, 3],
      [4, 3],
      [4, 4],
      [4, 4],
      [4, 4],
    ])
  })
})
