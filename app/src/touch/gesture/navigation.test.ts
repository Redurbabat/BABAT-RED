import { describe, expect, it } from 'vitest'
import { collapseProgress, largeTitleScale, materialStretch, snapCollapse } from './navigation'

describe('large title collapse', () => {
  it('maps the scroll position over the collapse range to 0…1', () => {
    expect(collapseProgress(0, 52)).toBe(0)
    expect(collapseProgress(26, 52)).toBe(0.5)
    expect(collapseProgress(200, 52)).toBe(1)
    expect(collapseProgress(-40, 52)).toBe(0)
  })

  it('shorter pages collapse fully within what they can scroll (F7 pitfall)', () => {
    // Only 30 px of scroll available: 30 px must already mean fully collapsed.
    expect(collapseProgress(30, 52, 30)).toBe(1)
  })

  it('stretches the large title a little when pulled past the top', () => {
    expect(largeTitleScale(0)).toBe(1)
    expect(largeTitleScale(50)).toBe(1) // scrolling down never scales
    expect(largeTitleScale(-60)).toBeGreaterThan(1)
    expect(largeTitleScale(-10000)).toBeLessThanOrEqual(1.12)
  })

  it('snaps a half-collapsed title open or closed when scrolling stops', () => {
    expect(snapCollapse(10, 52)).toBe(0)
    expect(snapCollapse(40, 52)).toBe(52)
    expect(snapCollapse(0, 52)).toBeNull()
    expect(snapCollapse(52, 52)).toBeNull()
    expect(snapCollapse(300, 52)).toBeNull()
  })
})

describe('materialStretch (tab-bar material stretches while it travels)', () => {
  it('is 1 at rest and grows with speed', () => {
    expect(materialStretch(0)).toBe(1)
    expect(materialStretch(800)).toBeGreaterThan(1)
    expect(materialStretch(-800)).toBeCloseTo(materialStretch(800), 9)
    expect(materialStretch(3000)).toBeGreaterThan(materialStretch(800))
  })
  it('is capped so it never looks broken', () => {
    expect(materialStretch(1e6)).toBeLessThanOrEqual(1.4)
  })
})
