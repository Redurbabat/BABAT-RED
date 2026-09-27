import { describe, expect, it } from 'vitest'
import {
  dampingRatio,
  settleDuration,
  solveSpring,
  springFromPerceptual,
  springToLinearEasing,
  type SpringParams,
} from './spring'

const TAU = Math.PI * 2

const underdamped: SpringParams = { stiffness: 300, damping: 12, mass: 1 } // ζ ≈ 0.35
const critical: SpringParams = { stiffness: 400, damping: 40, mass: 1 } // ζ = 1
const overdamped: SpringParams = { stiffness: 100, damping: 60, mass: 2 } // ζ ≈ 2.12
const regimes = [
  ['underdamped', underdamped],
  ['critically damped', critical],
  ['overdamped', overdamped],
] as const

describe('springFromPerceptual (duration + bounce → stiffness/damping)', () => {
  it('maps duration to stiffness (2π/d)² and bounce 0 to critical damping', () => {
    const p = springFromPerceptual({ duration: 0.5, bounce: 0 })
    expect(p.mass).toBe(1)
    expect(p.stiffness).toBeCloseTo((TAU / 0.5) ** 2, 6)
    expect(p.damping).toBeCloseTo((4 * Math.PI) / 0.5, 6)
    expect(dampingRatio(p)).toBeCloseTo(1, 9)
  })

  it('positive bounce lowers the damping ratio to 1 - bounce', () => {
    expect(dampingRatio(springFromPerceptual({ duration: 0.4, bounce: 0.3 }))).toBeCloseTo(0.7, 9)
  })

  it('negative bounce gives an overdamped ratio 1 / (1 + bounce)', () => {
    expect(dampingRatio(springFromPerceptual({ duration: 0.4, bounce: -0.5 }))).toBeCloseTo(2, 9)
  })

  it('rejects non-positive durations', () => {
    expect(() => springFromPerceptual({ duration: 0, bounce: 0 })).toThrow(RangeError)
    expect(() => springFromPerceptual({ duration: -1, bounce: 0 })).toThrow(RangeError)
  })

  it('clamps extreme bounce values instead of producing Infinity/NaN', () => {
    for (const bounce of [-1, -5, 1, 5]) {
      const p = springFromPerceptual({ duration: 0.3, bounce })
      expect(Number.isFinite(p.damping)).toBe(true)
      expect(p.damping).toBeGreaterThan(0)
    }
  })
})

describe('solveSpring (analytic damped harmonic oscillator)', () => {
  it('rejects non-physical parameters', () => {
    expect(() => solveSpring({ stiffness: 0, damping: 1, mass: 1 }, 0, 1)).toThrow(RangeError)
    expect(() => solveSpring({ stiffness: 1, damping: -1, mass: 1 }, 0, 1)).toThrow(RangeError)
    expect(() => solveSpring({ stiffness: 1, damping: 1, mass: 0 }, 0, 1)).toThrow(RangeError)
  })

  for (const [name, params] of regimes) {
    describe(name, () => {
      const at = (t: number) => solveSpring(params, 10, 110, -250)(t)

      it('starts exactly at the initial value and velocity', () => {
        const s = at(0)
        expect(s.value).toBeCloseTo(10, 9)
        expect(s.velocity).toBeCloseTo(-250, 9)
      })

      it('converges to the target and comes to rest', () => {
        const s = at(8)
        expect(s.value).toBeCloseTo(110, 3)
        expect(s.velocity).toBeCloseTo(0, 3)
      })

      it('reports a velocity that is the time derivative of the value', () => {
        const h = 1e-5
        for (const t of [0.01, 0.05, 0.13, 0.4]) {
          const numeric = (at(t + h).value - at(t - h).value) / (2 * h)
          expect(at(t).velocity).toBeCloseTo(numeric, 2)
        }
      })

      it('satisfies m·x″ + c·x′ + k·x = 0 (the spring ODE)', () => {
        const h = 1e-5
        for (const t of [0.02, 0.08, 0.21, 0.5]) {
          const accel = (at(t + h).velocity - at(t - h).velocity) / (2 * h)
          const x = at(t).value - 110
          const residual = params.mass * accel + params.damping * at(t).velocity + params.stiffness * x
          // Compare against the magnitude of the biggest term so the check is scale-independent.
          const scale = Math.max(1, Math.abs(params.stiffness * x), Math.abs(params.damping * at(t).velocity))
          expect(Math.abs(residual) / scale).toBeLessThan(1e-4)
        }
      })

      it('never gains energy (½kx² + ½mv² is non-increasing)', () => {
        let previous = Infinity
        for (let t = 0; t <= 2; t += 1 / 240) {
          const s = at(t)
          const x = s.value - 110
          const energy = 0.5 * params.stiffness * x * x + 0.5 * params.mass * s.velocity * s.velocity
          expect(energy).toBeLessThanOrEqual(previous + 1e-9)
          previous = energy
        }
      })
    })
  }

  it('an underdamped spring overshoots, a critically damped one from rest does not', () => {
    const bouncy = solveSpring(springFromPerceptual({ duration: 0.5, bounce: 0.3 }), 0, 1)
    const smooth = solveSpring(springFromPerceptual({ duration: 0.5, bounce: 0 }), 0, 1)
    let bouncyMax = 0
    let smoothMax = 0
    let previous = 0
    for (let t = 0; t <= 2; t += 1 / 240) {
      bouncyMax = Math.max(bouncyMax, bouncy(t).value)
      const v = smooth(t).value
      smoothMax = Math.max(smoothMax, v)
      expect(v).toBeGreaterThanOrEqual(previous - 1e-12) // monotonic approach
      previous = v
    }
    expect(bouncyMax).toBeGreaterThan(1.02)
    expect(smoothMax).toBeLessThanOrEqual(1 + 1e-9)
  })

  it('stays accurate for extremely overdamped springs (no cancellation in the slow root)', () => {
    // Time constant c/k = 1 s, ζ ≈ 5e149: must still move towards the target like e^{-t}.
    const at = solveSpring({ stiffness: 1e300, damping: 1e300, mass: 1 }, 0, 1)
    expect(at(1).value).toBeCloseTo(1 - Math.exp(-1), 6)
  })

  it('is continuous across the critical boundary (ζ just below / above 1)', () => {
    const below = solveSpring({ stiffness: 100, damping: 20 * (1 - 1e-7), mass: 1 }, 0, 1)
    const exact = solveSpring({ stiffness: 100, damping: 20, mass: 1 }, 0, 1)
    const above = solveSpring({ stiffness: 100, damping: 20 * (1 + 1e-7), mass: 1 }, 0, 1)
    for (const t of [0.05, 0.2, 0.6]) {
      expect(below(t).value).toBeCloseTo(exact(t).value, 5)
      expect(above(t).value).toBeCloseTo(exact(t).value, 5)
    }
  })

  it('a zero-distance, zero-velocity spring stays put', () => {
    const at = solveSpring(critical, 5, 5, 0)
    expect(at(0.3)).toEqual({ value: 5, velocity: 0 })
  })
})

describe('settleDuration', () => {
  it('matches the closed form for a critically damped spring from rest', () => {
    // e^{-u}(1 + u) = 0.001  →  u ≈ 9.2334, t = u / ω₀ with ω₀ = 2π / 0.5
    const t = settleDuration(springFromPerceptual({ duration: 0.5, bounce: 0 }), 0, 1, 0, {
      restDelta: 0.001,
      restSpeed: Infinity,
    })
    expect(t).toBeCloseTo((9.2334 * 0.5) / TAU, 2)
  })

  it('takes longer for bouncier springs of the same perceptual duration', () => {
    const smooth = settleDuration(springFromPerceptual({ duration: 0.5, bounce: 0 }), 0, 1)
    const bouncy = settleDuration(springFromPerceptual({ duration: 0.5, bounce: 0.4 }), 0, 1)
    expect(bouncy).toBeGreaterThan(smooth)
  })

  it('is 0 when already at rest on the target', () => {
    expect(settleDuration(critical, 1, 1, 0)).toBe(0)
  })

  it('is capped by maxDuration', () => {
    const lazy: SpringParams = { stiffness: 1, damping: 0.01, mass: 1 }
    expect(settleDuration(lazy, 0, 1000, 0, { maxDuration: 3 })).toBe(3)
  })
})

describe('springToLinearEasing (spring → CSS linear())', () => {
  it('produces a valid linear() function that starts at 0 and ends at 1', () => {
    const { easing, duration } = springToLinearEasing(springFromPerceptual({ duration: 0.4, bounce: 0.2 }))
    expect(easing.startsWith('linear(0, ')).toBe(true)
    expect(easing.endsWith(', 1)')).toBe(true)
    const points = easing.slice('linear('.length, -1).split(', ').map(Number)
    expect(points.every((n) => Number.isFinite(n))).toBe(true)
    expect(points.length).toBeGreaterThanOrEqual(12)
    expect(points.length).toBeLessThanOrEqual(64)
    expect(duration).toBeGreaterThan(0.2)
    expect(duration).toBeLessThan(2)
  })

  it('keeps the overshoot of a bouncy spring', () => {
    const { easing } = springToLinearEasing(springFromPerceptual({ duration: 0.5, bounce: 0.35 }))
    const points = easing.slice('linear('.length, -1).split(', ').map(Number)
    expect(Math.max(...points)).toBeGreaterThan(1.05)
  })

  it('never overshoots for a critically damped spring', () => {
    const { easing } = springToLinearEasing(springFromPerceptual({ duration: 0.5, bounce: 0 }))
    const points = easing.slice('linear('.length, -1).split(', ').map(Number)
    expect(Math.max(...points)).toBeLessThanOrEqual(1)
  })

  it('never exceeds a point budget below the usual minimum of 12', () => {
    const { easing } = springToLinearEasing(springFromPerceptual({ duration: 0.4, bounce: 0.2 }), { maxPoints: 5 })
    expect(easing.slice('linear('.length, -1).split(', ')).toHaveLength(5)
    expect(() => springToLinearEasing(springFromPerceptual({ duration: 0.4, bounce: 0 }), { maxPoints: 1 })).toThrow(RangeError)
  })

  it('refuses springs that do not settle instead of jumping at the end', () => {
    expect(() => springToLinearEasing(springFromPerceptual({ duration: 4, bounce: 0.9 }))).toThrow(RangeError)
  })

  it('respects the requested precision and point budget', () => {
    const { easing } = springToLinearEasing(springFromPerceptual({ duration: 1.2, bounce: 0.5 }), {
      maxPoints: 20,
      precision: 2,
    })
    const points = easing.slice('linear('.length, -1).split(', ')
    expect(points.length).toBeLessThanOrEqual(20)
    expect(points.every((p) => !p.includes('.') || p.split('.')[1].length <= 2)).toBe(true)
  })
})
