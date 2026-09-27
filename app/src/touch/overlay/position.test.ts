import { describe, expect, it } from 'vitest'
import { placePopover } from './position'

const viewport = { width: 390, height: 844 }
const size = { width: 250, height: 200 }

describe('placePopover', () => {
  it('opens below the anchor when there is room, centred on it', () => {
    const p = placePopover({ top: 100, left: 150, width: 90, height: 40 }, size, viewport)
    expect(p.side).toBe('bottom')
    expect(p.top).toBe(100 + 40 + 8)
    expect(p.left).toBe(150 + 45 - 125)
  })

  it('flips above when there is not enough room below', () => {
    const p = placePopover({ top: 700, left: 150, width: 90, height: 40 }, size, viewport)
    expect(p.side).toBe('top')
    expect(p.top).toBe(700 - 8 - 200)
  })

  it('keeps a margin from the screen edges and aims the origin at the anchor', () => {
    const p = placePopover({ top: 100, left: 340, width: 40, height: 40 }, size, viewport)
    expect(p.left).toBe(390 - 12 - 250)
    // Scale-in starts from the anchor centre, expressed inside the popover box.
    expect(p.originX).toBe(360 - p.left)
    expect(p.originY).toBe(0)
  })

  it('uses the larger side and caps the height when neither fits', () => {
    const p = placePopover({ top: 300, left: 150, width: 90, height: 40 }, { width: 250, height: 900 }, viewport)
    expect(p.side).toBe('bottom') // 496 px below vs 288 above
    expect(p.maxHeight).toBe(844 - 340 - 8 - 12)
  })

  it('respects a preferred side when it fits', () => {
    const p = placePopover({ top: 400, left: 150, width: 90, height: 40 }, size, viewport, { prefer: 'top' })
    expect(p.side).toBe('top')
  })
})
