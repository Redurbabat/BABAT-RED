import { describe, expect, it } from 'vitest'
import { bakeGlassField, roundedRectDistance, roundedRectPolygon } from './field'
import { glassFilterMarkup, filterPadding } from './filter'
import { supportsRefraction } from './support'

describe('roundedRectDistance (signed distance, negative inside)', () => {
  it('is minus the half of the shorter side at the centre', () => {
    expect(roundedRectDistance(0, 0, 50, 30, 10)).toBeCloseTo(-30, 9)
  })
  it('is 0 on a straight edge and positive outside', () => {
    expect(roundedRectDistance(50, 0, 50, 30, 10)).toBeCloseTo(0, 9)
    expect(roundedRectDistance(60, 0, 50, 30, 10)).toBeCloseTo(10, 9)
  })
  it('follows the rounded corner', () => {
    // Corner centre at (40, 20), radius 10: the point 45° out on the arc is on the edge.
    const a = 40 + 10 * Math.SQRT1_2
    const b = 20 + 10 * Math.SQRT1_2
    expect(roundedRectDistance(a, b, 50, 30, 10)).toBeCloseTo(0, 9)
    // The sharp corner point (50, 30) is outside a rounded rect.
    expect(roundedRectDistance(50, 30, 50, 30, 10)).toBeGreaterThan(0)
  })
})

describe('bakeGlassField', () => {
  const w = 120
  const h = 60
  const field = bakeGlassField({ width: w, height: h, radius: 20, bevel: 14 })
  const px = (x: number, y: number) => {
    const i = (y * w + x) * 4
    return [field[i], field[i + 1], field[i + 2], field[i + 3]]
  }

  it('is neutral (no displacement, no rim) in the flat middle', () => {
    expect(px(60, 30)).toEqual([128, 128, 0, 255])
  })

  it('pushes horizontally at the left and right edges, in opposite directions', () => {
    const [rLeft, gLeft] = px(2, 30)
    const [rRight] = px(w - 3, 30)
    expect(rLeft).toBeGreaterThan(160)
    expect(Math.abs(gLeft - 128)).toBeLessThanOrEqual(2)
    expect(rRight).toBeLessThan(96)
    expect(rLeft + rRight).toBeGreaterThanOrEqual(254)
    expect(rLeft + rRight).toBeLessThanOrEqual(258)
  })

  it('pushes vertically at the top and bottom edges', () => {
    expect(px(60, 2)[1]).toBeGreaterThan(160)
    expect(px(60, h - 3)[1]).toBeLessThan(96)
  })

  it('carries a Fresnel ring in blue: bright at the rim, zero inside and outside', () => {
    expect(px(1, 30)[2]).toBeGreaterThan(40)
    expect(px(60, 30)[2]).toBe(0)
    expect(px(0, 0)[2]).toBe(0) // outside the rounded corner
  })

  it('stays neutral outside the rounded corners', () => {
    expect(px(0, 0)).toEqual([128, 128, 0, 255])
  })
})

describe('glassFilterMarkup', () => {
  it('builds a single-pass lens with a negative scale', () => {
    const svg = glassFilterMarkup({ id: 'g1', map: 'data:x', width: 200, height: 80, refraction: 40, rim: 0 })
    expect(svg).toContain('id="g1"')
    expect(svg).toContain('href="data:x"')
    expect(svg.match(/<feDisplacementMap/g)).toHaveLength(1)
    expect(svg).toContain('scale="-40"')
    expect(svg).toContain('filterUnits="userSpaceOnUse"')
  })

  it('never splits colour channels (Chromium renders that dark inside backdrop-filter)', () => {
    const svg = glassFilterMarkup({ id: 'g2', map: 'data:x', width: 200, height: 80, refraction: 40, rim: 0.4 })
    expect(svg.match(/<feDisplacementMap/g)).toHaveLength(1)
    expect(svg).not.toContain('type="matrix" values="1 0 0 0 0')
  })

  it('adds a saturated rim glow masked by the blue channel', () => {
    const svg = glassFilterMarkup({ id: 'g3', map: 'data:x', width: 200, height: 80, refraction: 40, rim: 0.5 })
    expect(svg).toContain('type="saturate"')
    expect(svg).toContain('operator="in"')
  })

  it('sizes the optics margin by how far displacement and blur can reach', () => {
    expect(filterPadding(40, 1)).toBe(Math.ceil(40 * 0.6 + 3 + 8))
  })

  it('covers the whole optics layer with the map (no uncovered, falsely displaced pixels)', () => {
    const svg = glassFilterMarkup({ id: 'g4', map: 'm', width: 180, height: 130, refraction: 40, rim: 0 })
    expect(svg).toContain('<filter id="g4" filterUnits="userSpaceOnUse" x="0" y="0" width="180" height="130"')
    expect(svg).toContain('x="0" y="0" width="180" height="130" preserveAspectRatio="none"')
  })
})

describe('bakeGlassField with a margin', () => {
  it('keeps the margin neutral and puts the rim at the inset shape', () => {
    const w = 160
    const h = 100
    const field = bakeGlassField({ width: w, height: h, radius: 20, bevel: 12, inset: 30 })
    const px = (x: number, y: number) => Array.from(field.slice((y * w + x) * 4, (y * w + x) * 4 + 4))
    expect(px(10, 50)).toEqual([128, 128, 0, 255]) // inside the margin
    expect(px(32, 50)[0]).toBeGreaterThan(160) // just inside the glass edge at x = 30
  })
})

describe('roundedRectPolygon (clip outline for corners that are not circles)', () => {
  const points = (css: string) =>
    Array.from(css.matchAll(/(-?[\d.]+)px (-?[\d.]+)px/g), (m) => [Number(m[1]), Number(m[2])] as const)

  for (const exponent of [2, 4]) {
    it(`puts every vertex on the outline of the same shape the map is baked from (n = ${exponent})`, () => {
      // Glass 200 × 80 with radius 24, placed at (30, 30) inside a larger optics layer.
      const css = roundedRectPolygon({ x: 30, y: 30, width: 200, height: 80, radius: 24, exponent })
      expect(css).toMatch(/^polygon\(/)
      const vertices = points(css)
      expect(vertices.length).toBeGreaterThanOrEqual(4 * 8)
      for (const [x, y] of vertices) {
        expect(Math.abs(roundedRectDistance(x - 130, y - 70, 100, 40, 24, exponent))).toBeLessThan(0.02)
      }
      // It reaches all four straight edges.
      const xs = vertices.map((v) => v[0])
      const ys = vertices.map((v) => v[1])
      expect([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]).toEqual([30, 230, 30, 110])
    })
  }
})

describe('supportsRefraction', () => {
  const css = (ok: boolean) => ({ supports: () => ok })
  const chrome = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36'
  const safari = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
  const firefox = 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'

  it('is true for Chromium browsers that parse backdrop-filter url()', () => {
    expect(supportsRefraction({ CSS: css(true), userAgent: chrome })).toBe(true)
  })
  it('is false for Safari and Firefox even if the value parses (they do not render it)', () => {
    expect(supportsRefraction({ CSS: css(true), userAgent: safari })).toBe(false)
    expect(supportsRefraction({ CSS: css(true), userAgent: firefox })).toBe(false)
  })
  it('is false on iPhone and iPad, where every browser (Chrome, Edge too) is WebKit underneath', () => {
    const crios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/141.0.7390.41 Mobile/15E148 Safari/604.1'
    const edgios = 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 EdgiOS/140.0.3485.94 Mobile/15E148 Safari/605.1.15'
    const opios = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1 OPT/5.0.0'
    for (const userAgent of [crios, edgios, opios]) expect(supportsRefraction({ CSS: css(true), userAgent })).toBe(false)
  })
  it('is true for Blink browsers on Android and desktop (Edge, Samsung Internet)', () => {
    const android = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36'
    const edge = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 Edg/141.0.0.0'
    const samsung = 'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36'
    for (const userAgent of [android, edge, samsung]) expect(supportsRefraction({ CSS: css(true), userAgent })).toBe(true)
  })
  it('is false without CSS support', () => {
    expect(supportsRefraction({ CSS: css(false), userAgent: chrome })).toBe(false)
    expect(supportsRefraction({ CSS: undefined, userAgent: chrome })).toBe(false)
  })
})
