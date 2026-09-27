import { describe, expect, it, vi } from 'vitest'
import { animateSpring, type FrameScheduler } from './animateSpring'
import { solveSpring, springFromPerceptual } from './spring'

/** Deterministic clock + frame queue so tests never depend on real time. */
function fakeScheduler() {
  let now = 0
  let queue = new Map<number, (time: number) => void>()
  let nextId = 1
  const scheduler: FrameScheduler = {
    now: () => now,
    request: (cb) => {
      const id = nextId++
      queue.set(id, cb)
      return id
    },
    cancel: (id) => {
      queue.delete(id)
    },
  }
  /** Moves the clock and runs queued frames with `now - lag` (rAF frame-start times lag behind). */
  const advance = (ms: number, lag = 0) => {
    now += ms
    const current = queue
    queue = new Map()
    for (const cb of current.values()) cb(now - lag)
  }
  const run = (ms: number, frame = 1000 / 60) => {
    for (let t = 0; t < ms; t += frame) advance(frame)
  }
  return { scheduler, advance, run, pending: () => queue.size }
}

const params = springFromPerceptual({ duration: 0.4, bounce: 0.2 })

describe('animateSpring', () => {
  it('follows the analytic solution regardless of frame timing', () => {
    const clock = fakeScheduler()
    const seen: number[] = []
    animateSpring({ from: 0, to: 100, params, scheduler: clock.scheduler, onUpdate: (v) => seen.push(v) })
    clock.advance(7)
    clock.advance(33) // a dropped frame
    clock.advance(16)
    const exact = solveSpring(params, 0, 100, 0)
    expect(seen.at(-1)).toBeCloseTo(exact(0.056).value, 6)
  })

  it('finishes exactly on the target and calls onComplete once', () => {
    const clock = fakeScheduler()
    const onUpdate = vi.fn()
    const onComplete = vi.fn()
    animateSpring({ from: 0, to: 1, params, scheduler: clock.scheduler, onUpdate, onComplete })
    clock.run(3000)
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenLastCalledWith(1, 0)
    expect(clock.pending()).toBe(0)
  })

  it('stop() halts updates and reports the current value and velocity', () => {
    const clock = fakeScheduler()
    const onUpdate = vi.fn()
    const onComplete = vi.fn()
    const anim = animateSpring({ from: 0, to: 1, params, scheduler: clock.scheduler, onUpdate, onComplete })
    clock.advance(50)
    const state = anim.stop()
    const calls = onUpdate.mock.calls.length
    clock.run(500)
    expect(onUpdate.mock.calls.length).toBe(calls)
    expect(onComplete).not.toHaveBeenCalled()
    const exact = solveSpring(params, 0, 1, 0)(0.05)
    expect(state.value).toBeCloseTo(exact.value, 6)
    expect(state.velocity).toBeCloseTo(exact.velocity, 6)
  })

  it('retarget keeps value and velocity continuous (interruptible like iOS)', () => {
    const clock = fakeScheduler()
    const seen: Array<[number, number]> = []
    const anim = animateSpring({
      from: 0,
      to: 100,
      params,
      scheduler: clock.scheduler,
      onUpdate: (v, vel) => seen.push([v, vel]),
    })
    clock.advance(80)
    const before = solveSpring(params, 0, 100, 0)(0.08)
    anim.retarget(-40)
    clock.advance(1)
    const after = seen.at(-1)!
    // 1 ms later the value has barely moved and velocity is still the same sign/magnitude.
    expect(after[0]).toBeCloseTo(before.value + before.velocity * 0.001, 0)
    expect(Math.sign(after[1])).toBe(Math.sign(before.velocity))
    clock.run(3000)
    expect(seen.at(-1)![0]).toBe(-40)
  })

  it('never samples before the start: a frame time earlier than the start clamps to t = 0', () => {
    const clock = fakeScheduler()
    const seen: number[] = []
    animateSpring({ from: 0, to: 100, velocity: 3000, params, scheduler: clock.scheduler, onUpdate: (v) => seen.push(v) })
    clock.advance(1, 5) // frame claims to start 4 ms before the animation did
    expect(seen[0]).toBe(0)
  })

  it('stop() called from inside onUpdate really stops', () => {
    const clock = fakeScheduler()
    const onComplete = vi.fn()
    let calls = 0
    const anim = animateSpring({
      from: 0,
      to: 100,
      params,
      scheduler: clock.scheduler,
      onUpdate: () => {
        calls += 1
        if (calls === 3) anim.stop()
      },
      onComplete,
    })
    clock.run(2000)
    expect(calls).toBe(3)
    expect(onComplete).not.toHaveBeenCalled()
    expect(clock.pending()).toBe(0)
  })

  it('retarget() called from inside onUpdate leaves exactly one running loop', () => {
    const clock = fakeScheduler()
    let redirected = false
    const anim = animateSpring({
      from: 0,
      to: 100,
      params,
      scheduler: clock.scheduler,
      onUpdate: (v) => {
        if (!redirected && v > 30) {
          redirected = true
          anim.retarget(-50)
        }
      },
    })
    for (let i = 0; i < 20; i += 1) {
      clock.advance(16)
      expect(clock.pending()).toBeLessThanOrEqual(1)
    }
  })

  it('after stop(), retarget() starts from where it stopped and a second stop() returns that state', () => {
    const clock = fakeScheduler()
    const seen: number[] = []
    const anim = animateSpring({ from: 0, to: 100, params, scheduler: clock.scheduler, onUpdate: (v) => seen.push(v) })
    clock.advance(50)
    const first = anim.stop()
    expect(anim.stop().value).toBeCloseTo(first.value, 9)
    anim.retarget(0)
    clock.advance(1)
    expect(Math.abs(seen.at(-1)! - first.value)).toBeLessThan(1)
  })

  it('jumps straight to the target when reduced motion is requested', () => {
    const clock = fakeScheduler()
    const onUpdate = vi.fn()
    const onComplete = vi.fn()
    animateSpring({ from: 0, to: 9, params, scheduler: clock.scheduler, onUpdate, onComplete, reducedMotion: true })
    expect(onUpdate).toHaveBeenCalledWith(9, 0)
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(clock.pending()).toBe(0)
  })

  it('does not visibly snap at the end with the default rest thresholds', () => {
    const clock = fakeScheduler()
    const seen: number[] = []
    animateSpring({
      from: 0,
      to: 1,
      params: springFromPerceptual({ duration: 4, bounce: 0 }),
      scheduler: clock.scheduler,
      onUpdate: (v) => seen.push(v),
    })
    clock.run(20000)
    expect(seen.at(-1)).toBe(1)
    // restDelta (0.01) plus at most one frame of residual motion
    expect(Math.abs(1 - seen.at(-2)!)).toBeLessThanOrEqual(0.012)
  })

  it('uses restDelta/restSpeed in the caller units (e.g. pixels)', () => {
    const clock = fakeScheduler()
    const onComplete = vi.fn()
    animateSpring({
      from: 0,
      to: 300,
      params: springFromPerceptual({ duration: 0.5, bounce: 0 }),
      scheduler: clock.scheduler,
      restDelta: 0.5,
      restSpeed: 5,
      onUpdate: () => {},
      onComplete,
    })
    clock.run(600)
    expect(onComplete).not.toHaveBeenCalled()
    clock.run(600)
    expect(onComplete).toHaveBeenCalledTimes(1)
  })
})
