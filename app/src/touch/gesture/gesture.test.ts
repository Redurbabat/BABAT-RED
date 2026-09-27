import { describe, expect, it } from 'vitest'
import { lockAxis } from './axisLock'
import { project, selectSnapPoint } from './momentum'
import { PULL_THRESHOLD, pullOffset } from './pull'
import { rubberband, rubberbandClamp } from './rubberband'
import { backgroundTransform, resolveDetents, sheetProgress } from './sheet'
import { resolveSwipeRelease, revealProgress, swipeDistance } from './swipeActions'
import { resolveSwipeBack, swipeBackFrame } from './swipeBack'
import { createVelocityTracker } from './velocity'

describe('createVelocityTracker', () => {
  it('measures a constant drag in units per second', () => {
    const tracker = createVelocityTracker()
    for (let t = 0; t <= 160; t += 16) tracker.add(t * 0.5, t) // 0.5 px/ms
    expect(tracker.velocity(160)).toBeCloseTo(500, 0)
  })

  it('only looks at the recent window, so a late flick is not diluted by a slow start', () => {
    const tracker = createVelocityTracker({ windowMs: 100 })
    let x = 0
    for (let t = 0; t <= 400; t += 16) tracker.add((x += 0.2), t) // slow crawl
    for (let t = 416; t <= 496; t += 16) tracker.add((x += 24), t) // fast flick: 1.5 px/ms
    expect(tracker.velocity(496)).toBeGreaterThan(1300)
  })

  it('ignores a stale touch-down point after holding still (Motion pitfall)', () => {
    const tracker = createVelocityTracker({ windowMs: 100 })
    tracker.add(0, 0) // finger lands, then rests for 600 ms
    tracker.add(10, 600)
    tracker.add(40, 616)
    tracker.add(70, 632)
    // Velocity must come from the last 32 ms (≈ 1.9 px/ms), not from the 600 ms hold.
    expect(tracker.velocity(632)).toBeGreaterThan(1500)
  })

  it('does not trust a single late move after a long rest (sparse events)', () => {
    const tracker = createVelocityTracker({ windowMs: 100 })
    tracker.add(0, 0)
    tracker.add(30, 400)
    expect(tracker.velocity(400)).toBe(0)
  })

  it('reports 0 when the finger stopped before lifting', () => {
    const tracker = createVelocityTracker({ windowMs: 100 })
    for (let t = 0; t <= 80; t += 16) tracker.add(t * 2, t)
    expect(tracker.velocity(300)).toBe(0)
  })

  it('is 0 with fewer than two samples or zero elapsed time, and after reset', () => {
    const tracker = createVelocityTracker()
    expect(tracker.velocity(0)).toBe(0)
    tracker.add(5, 10)
    expect(tracker.velocity(10)).toBe(0)
    tracker.add(9, 10)
    expect(tracker.velocity(10)).toBe(0)
    tracker.add(20, 26)
    tracker.reset()
    expect(tracker.velocity(26)).toBe(0)
  })
})

describe('rubberband (soft edge, c = 0.55)', () => {
  it('is 0 at the edge and follows with slope c just past it', () => {
    expect(rubberband(0, 800)).toBe(0)
    expect(rubberband(1, 800)).toBeCloseTo(0.55, 2)
  })

  it('matches the closed form (x·d·c) / (d + c·|x|)', () => {
    expect(rubberband(100, 800)).toBeCloseTo((100 * 800 * 0.55) / (800 + 55), 9)
  })

  it('never exceeds the dimension and keeps the sign', () => {
    expect(rubberband(1e7, 800)).toBeLessThan(800)
    expect(rubberband(1e7, 800)).toBeGreaterThan(799)
    expect(rubberband(-100, 800)).toBeCloseTo(-rubberband(100, 800), 9)
  })

  it('grows monotonically but ever more slowly', () => {
    const a = rubberband(100, 600)
    const b = rubberband(200, 600)
    const c = rubberband(300, 600)
    expect(b).toBeGreaterThan(a)
    expect(c).toBeGreaterThan(b)
    expect(c - b).toBeLessThan(b - a)
  })

  it('rubberbandClamp is the identity inside the range and soft outside', () => {
    expect(rubberbandClamp(50, 0, 100, 800)).toBe(50)
    expect(rubberbandClamp(150, 0, 100, 800)).toBeCloseTo(100 + rubberband(50, 800), 9)
    expect(rubberbandClamp(-30, 0, 100, 800)).toBeCloseTo(-rubberband(30, 800), 9)
  })
})

describe('momentum projection', () => {
  it('projects the resting distance of a flick like scroll deceleration', () => {
    expect(project(1000)).toBeCloseTo(499, 6) // 0.998 → × 0.499
    expect(project(-1000)).toBeCloseTo(-499, 6)
    expect(project(1000, 0.99)).toBeCloseTo(99, 6)
    expect(project(0)).toBe(0)
  })

  const points = [0, 300, 600] // e.g. sheet offsets: open-large, medium, small

  it('stays on the nearest point when released without speed', () => {
    expect(selectSnapPoint({ position: 260, velocity: 0, points })).toBe(1)
    expect(selectSnapPoint({ position: 460, velocity: 0, points })).toBe(2)
  })

  it('a flick carries to the point nearest the projected endpoint (can skip one)', () => {
    expect(selectSnapPoint({ position: 20, velocity: 1400, points })).toBe(2) // 20 + 699
  })

  it('never goes against a clear flick direction', () => {
    // Projection alone (310 + 100) would pick index 1 = 300, which is BEHIND the finger direction.
    expect(selectSnapPoint({ position: 310, velocity: 400, points, decelerationRate: 0.99 })).toBe(2)
    expect(selectSnapPoint({ position: 290, velocity: -400, points, decelerationRate: 0.99 })).toBe(0)
  })

  it('works with unsorted points and returns the original index', () => {
    expect(selectSnapPoint({ position: 580, velocity: 0, points: [600, 0, 300] })).toBe(0)
  })
})

describe('lockAxis (decide drag direction after a small slop)', () => {
  it('stays undecided inside the threshold', () => {
    expect(lockAxis(3, 4, 10)).toBeNull()
  })
  it('locks to the dominant axis once past the threshold', () => {
    expect(lockAxis(12, 3, 10)).toBe('x')
    expect(lockAxis(-2, -11, 10)).toBe('y')
  })
  it('uses a smaller threshold for mice', () => {
    expect(lockAxis(3, 0, 2)).toBe('x')
  })
})

describe('swipe actions (list rows)', () => {
  const opts = { actionsWidth: 160, rowWidth: 360 }

  it('follows the finger 1:1 until the actions are fully revealed', () => {
    expect(swipeDistance(100, opts)).toBe(100)
    expect(swipeDistance(160, opts)).toBe(160)
    expect(swipeDistance(-40, opts)).toBe(0) // cannot open the other way
  })

  it('resists past the actions width unless a full swipe is allowed', () => {
    const resisted = swipeDistance(260, opts)
    expect(resisted).toBeGreaterThan(160)
    expect(resisted).toBeLessThan(260)
    expect(swipeDistance(260, { ...opts, fullSwipe: true })).toBe(260)
    expect(swipeDistance(900, { ...opts, fullSwipe: true })).toBe(360)
  })

  it('reveals each action one after another (outermost first)', () => {
    const widths = [80, 80] // [outer, inner]
    expect(revealProgress(40, widths, 0)).toBeCloseTo(0.5)
    expect(revealProgress(40, widths, 1)).toBe(0)
    expect(revealProgress(120, widths, 0)).toBe(1)
    expect(revealProgress(120, widths, 1)).toBeCloseTo(0.5)
  })

  it('opens past half the actions width, else closes', () => {
    expect(resolveSwipeRelease({ distance: 90, velocity: 0, ...opts })).toBe('open')
    expect(resolveSwipeRelease({ distance: 70, velocity: 0, ...opts })).toBe('closed')
  })

  it('a flick decides by direction, not by position', () => {
    expect(resolveSwipeRelease({ distance: 30, velocity: 600, ...opts })).toBe('open')
    expect(resolveSwipeRelease({ distance: 150, velocity: -600, ...opts })).toBe('closed')
  })

  it('a long swipe past the threshold triggers the full action', () => {
    expect(resolveSwipeRelease({ distance: 240, velocity: 0, ...opts, fullSwipe: true })).toBe('full')
    expect(resolveSwipeRelease({ distance: 240, velocity: 0, ...opts, fullSwipe: false })).toBe('open')
  })
})

describe('swipe back (edge swipe between pages)', () => {
  it('moves the top page with the finger and the page below at 1/5 speed from -20 %', () => {
    const frame = swipeBackFrame(100, 400)
    expect(frame.progress).toBeCloseTo(0.25)
    expect(frame.top).toBe(100)
    expect(frame.below).toBeCloseTo(-60) // -20% of 400 = -80, moved 100/5 = 20
    expect(frame.dim).toBeCloseTo(0.75)
    expect(swipeBackFrame(-30, 400).top).toBe(0)
    expect(swipeBackFrame(900, 400).top).toBe(400)
  })

  it('commits past half the width or on a flick towards the edge, cancels otherwise', () => {
    expect(resolveSwipeBack({ distance: 210, velocity: 0, width: 400 })).toBe(true)
    expect(resolveSwipeBack({ distance: 150, velocity: 0, width: 400 })).toBe(false)
    expect(resolveSwipeBack({ distance: 60, velocity: 700, width: 400 })).toBe(true)
    expect(resolveSwipeBack({ distance: 300, velocity: -700, width: 400 })).toBe(false)
    expect(resolveSwipeBack({ distance: 4, velocity: 2000, width: 400 })).toBe(false) // barely moved
  })
})

describe('sheet detents', () => {
  it('resolves named, fractional and pixel detents to ascending heights', () => {
    expect(resolveDetents(['large', 'medium', 200, 0.3], { viewportHeight: 800, topGap: 40 })).toEqual([200, 240, 400, 760])
  })

  it('clamps to the maximum height and removes duplicates', () => {
    expect(resolveDetents([1, 'large', 2000], { viewportHeight: 800, topGap: 40 })).toEqual([760])
  })

  it('reports how far the sheet is between the last two detents', () => {
    expect(sheetProgress(400, [200, 400, 760])).toBe(0)
    expect(sheetProgress(580, [200, 400, 760])).toBeCloseTo(0.5)
    expect(sheetProgress(760, [200, 400, 760])).toBe(1)
    expect(sheetProgress(300, [300])).toBe(1)
    expect(sheetProgress(0, [0])).toBe(1) // degenerate, but never NaN
  })

  it('pushes the page behind back like a card (scale, offset, radius)', () => {
    expect(backgroundTransform(0, 390)).toEqual({ scale: 1, translateY: 0, radius: 0 })
    const full = backgroundTransform(1, 390)
    expect(full.scale).toBeCloseTo((390 - 26) / 390, 9)
    expect(full.translateY).toBe(14)
    expect(full.radius).toBe(12)
    expect(backgroundTransform(2, 390)).toEqual(full)
  })
})

describe('pull to refresh', () => {
  it('pulls softly and never runs away', () => {
    expect(pullOffset(-20)).toBe(0)
    expect(pullOffset(10)).toBeGreaterThan(7)
    expect(pullOffset(10)).toBeLessThan(10)
    expect(pullOffset(5000)).toBeLessThan(400)
  })

  it('needs roughly a 90 px pull to arm', () => {
    expect(pullOffset(80)).toBeLessThan(PULL_THRESHOLD)
    expect(pullOffset(100)).toBeGreaterThanOrEqual(PULL_THRESHOLD)
  })
})
