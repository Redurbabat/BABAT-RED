import { describe, expect, it } from 'vitest'
import { correctedRadius, flipDelta, flipFrame, flipTransform } from './flip'

const mini = { left: 20, top: 700, width: 48, height: 48 }
const full = { left: 40, top: 120, width: 300, height: 300 }

describe('flipDelta (First, Last → Invert)', () => {
  it('maps the last box back onto the first one (centre origin)', () => {
    const d = flipDelta(mini, full)
    // centres: mini (44, 724), full (190, 270)
    expect(d.x).toBeCloseTo(44 - 190, 9)
    expect(d.y).toBeCloseTo(724 - 270, 9)
    expect(d.scaleX).toBeCloseTo(48 / 300, 9)
    expect(d.scaleY).toBeCloseTo(48 / 300, 9)
  })

  it('is the identity for equal boxes', () => {
    expect(flipDelta(full, full)).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 })
  })

  it('never divides by zero for an empty last box', () => {
    const d = flipDelta(mini, { left: 0, top: 0, width: 0, height: 0 })
    expect(Number.isFinite(d.scaleX)).toBe(true)
    expect(Number.isFinite(d.scaleY)).toBe(true)
  })
})

describe('flipFrame (Play)', () => {
  const d = flipDelta(mini, full)
  it('starts on the inverted delta and ends on the identity', () => {
    expect(flipFrame(d, 0)).toEqual(d)
    expect(flipFrame(d, 1)).toEqual({ x: 0, y: 0, scaleX: 1, scaleY: 1 })
  })
  it('interpolates scale multiplicatively so the size changes evenly', () => {
    const half = flipFrame(d, 0.5)
    expect(half.scaleX).toBeCloseTo(Math.sqrt(48 / 300), 9)
  })
  it('keeps overshoot from a spring (progress > 1) instead of clamping it', () => {
    expect(flipFrame(d, 1.05).x).toBeCloseTo(-d.x * 0.05, 9)
  })
  it('a zero-size first box (collapsed, hidden) still gives finite frames, also in overshoot', () => {
    const fromNothing = flipDelta({ left: 20, top: 700, width: 0, height: 0 }, full)
    for (const progress of [0.5, 1.05, -0.05]) {
      const frame = flipFrame(fromNothing, progress)
      expect(Number.isFinite(frame.scaleX)).toBe(true)
      expect(Number.isFinite(frame.scaleY)).toBe(true)
      expect(frame.scaleX).toBeGreaterThanOrEqual(0)
    }
    // Half way it is half grown, not stuck at nothing.
    expect(flipFrame(fromNothing, 0.5).scaleX).toBeCloseTo(0.5, 9)
  })
})

describe('flipTransform and radius correction', () => {
  it('writes translate then scale, for a centre transform-origin', () => {
    expect(flipTransform({ x: 10, y: -5, scaleX: 0.5, scaleY: 0.25 })).toBe('translate3d(10px, -5px, 0) scale(0.5, 0.25)')
  })
  it('counter-scales the corner radius so it looks constant while scaled', () => {
    expect(correctedRadius(12, 0.5, 0.25)).toBe('24px / 48px')
    expect(correctedRadius(12, 1, 1)).toBe('12px / 12px')
  })
})
