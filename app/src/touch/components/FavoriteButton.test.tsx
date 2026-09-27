import { act } from 'react'
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest'
import { FavoriteButton, type FavoriteButtonProps } from './FavoriteButton'
import { fire, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
const realMatchMedia = window.matchMedia
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  window.matchMedia = realMatchMedia
  vi.useRealTimers()
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function prefersReducedMotion() {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion: reduce'),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia
}

const button = (root: Element) => root.querySelector('button')!
const icon = (root: Element) => root.querySelector('.ui-touch-favorite-icon')!
const burst = (root: Element) => root.querySelector('.ui-touch-favorite-burst')
const click = (el: HTMLElement) => act(() => el.click())
const animationEnd = () => new Event('animationend', { bubbles: true })

/** Particle directions in degrees, from the custom property that drives their flight. */
function particleAngles(root: Element) {
  return [...root.querySelectorAll<HTMLElement>('.ui-touch-favorite-particle')].map((p) =>
    parseFloat(p.style.getPropertyValue('--ui-touch-favorite-angle')),
  )
}

describe('FavoriteButton', () => {
  it('is a native toggle button named by `label`, at rest on first render', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    const btn = button(container)
    expect(btn.type).toBe('button')
    expect(btn.getAttribute('aria-label')).toBe('Merken')
    expect(btn.getAttribute('aria-pressed')).toBe('false')
    expect(btn.className).toContain('ui-touch-favorite--heart')
    expect(btn.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
    expect(burst(container)).toBe(null)
  })

  it('starts selected from `defaultSelected` without a burst', () => {
    const { container } = mount(<FavoriteButton label="Favorit" symbol="star" defaultSelected />)
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
    expect(button(container).className).toContain('ui-touch-favorite--star')
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
    expect(burst(container)).toBe(null)
  })

  it('select: flips aria-pressed, reports it, pops the glyph and fires a burst', () => {
    const onSelectedChange = vi.fn()
    const { container } = mount(<FavoriteButton label="Merken" onSelectedChange={onSelectedChange} />)
    click(button(container))
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
    expect(onSelectedChange).toHaveBeenCalledTimes(1)
    expect(onSelectedChange.mock.calls[0][0]).toBe(true)
    expect(icon(container).getAttribute('data-anim')).toBe('select')
    const b = burst(container)!
    expect(b.getAttribute('aria-hidden')).toBe('true')
    expect(b.querySelectorAll('.ui-touch-favorite-ring')).toHaveLength(1)
    const count = b.querySelectorAll('.ui-touch-favorite-particle').length
    expect(count).toBeGreaterThanOrEqual(6)
    expect(count).toBeLessThanOrEqual(8)
  })

  it('sends the particles out in every direction (distinct angles, no gap wider than 90°)', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    const angles = particleAngles(container).sort((a, b) => a - b)
    expect(angles.every((a) => Number.isFinite(a) && a >= 0 && a < 360)).toBe(true)
    expect(new Set(angles).size).toBe(angles.length)
    const gaps = angles.map((a, i) => (i === angles.length - 1 ? angles[0] + 360 : angles[i + 1]) - a)
    expect(Math.max(...gaps)).toBeLessThanOrEqual(90)
  })

  it('removes the burst when its own animation ends — a particle finishing does not count', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    fire(container.querySelector('.ui-touch-favorite-particle')!, animationEnd())
    expect(burst(container)).not.toBe(null)
    fire(burst(container)!, animationEnd())
    expect(burst(container)).toBe(null)
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
  })

  it('removes the burst after a safety timeout when animationend never arrives', () => {
    vi.useFakeTimers()
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    act(() => vi.advanceTimersByTime(2000))
    expect(burst(container)).toBe(null)
  })

  it('deselect: shrinks back without a new burst', () => {
    const onSelectedChange = vi.fn()
    const { container } = mount(<FavoriteButton label="Merken" defaultSelected onSelectedChange={onSelectedChange} />)
    click(button(container))
    expect(button(container).getAttribute('aria-pressed')).toBe('false')
    expect(onSelectedChange.mock.calls[0][0]).toBe(false)
    expect(icon(container).getAttribute('data-anim')).toBe('deselect')
    expect(burst(container)).toBe(null)
  })

  it('keeps one glyph element, so colour and fill can cross-fade; each change switches the animation (which restarts it)', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    const glyph = icon(container)
    const seen: Array<string | null> = []
    for (let i = 0; i < 3; i += 1) {
      click(button(container))
      seen.push(icon(container).getAttribute('data-anim'))
    }
    expect(icon(container)).toBe(glyph)
    expect(seen).toEqual(['select', 'deselect', 'select'])
  })

  it('clears the pop marker when the pop ends, so re-showing the button (display:none → shown) does not replay it', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    // Burst ends first; the glyph’s own animationend clears the marker.
    fire(burst(container)!, animationEnd())
    expect(icon(container).getAttribute('data-anim')).toBe('select')
    fire(icon(container).querySelector('svg')!, animationEnd())
    expect(icon(container).getAttribute('data-anim')).toBe('select')
    fire(icon(container), animationEnd())
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
    click(button(container))
    expect(icon(container).getAttribute('data-anim')).toBe('deselect')
  })

  it('the short lead-in ending does not cut the spring short; only the spring ending clears the marker', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    const ended = (animationName: string) => Object.assign(new Event('animationend', { bubbles: true }), { animationName })
    fire(icon(container), ended('ui-touch-favorite-pop-lead'))
    expect(icon(container).getAttribute('data-anim')).toBe('select')
    fire(icon(container), ended('ui-touch-favorite-pop'))
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
  })

  it('sprays a mirror-symmetric burst (a heart is symmetric): every spark has a twin of the same size', () => {
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    const sparks = [...container.querySelectorAll<HTMLElement>('.ui-touch-favorite-particle')].map((p) => ({
      angle: parseFloat(p.style.getPropertyValue('--ui-touch-favorite-angle')),
      near: p.classList.contains('ui-touch-favorite-particle--near'),
    }))
    for (const spark of sparks) {
      const mirror = (360 - spark.angle) % 360
      const twin = sparks.find((s) => Math.abs(s.angle - mirror) <= 1)
      expect(twin, `twin of ${spark.angle}°`).toBeDefined()
      expect(twin!.near).toBe(spark.near)
    }
  })

  it('under reduced motion the glyph is not marked for the pop either', () => {
    prefersReducedMotion()
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
    click(button(container))
    expect(icon(container).hasAttribute('data-anim')).toBe(false)
    expect(button(container).getAttribute('aria-pressed')).toBe('false')
  })

  it('offers no filled variant: the red / amber glyph would vanish on the accent fill', () => {
    expectTypeOf<NonNullable<FavoriteButtonProps['variant']>>().toEqualTypeOf<'tinted' | 'gray' | 'plain' | 'glass'>()
    const { container } = mount(<FavoriteButton label="Merken" variant="glass" />)
    expect(button(container).className).toContain('ui-touch-button--glass')
  })

  it('when controlled, reports the wish, follows the prop and animates on prop changes', () => {
    const onSelectedChange = vi.fn()
    const { container, rerender } = mount(
      <FavoriteButton label="Merken" selected={false} onSelectedChange={onSelectedChange} />,
    )
    click(button(container))
    expect(onSelectedChange.mock.calls[0][0]).toBe(true)
    expect(button(container).getAttribute('aria-pressed')).toBe('false')
    expect(burst(container)).toBe(null)
    rerender(<FavoriteButton label="Merken" selected onSelectedChange={onSelectedChange} />)
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
    expect(icon(container).getAttribute('data-anim')).toBe('select')
    expect(burst(container)).not.toBe(null)
  })

  it('under reduced motion only the state (colour/fill) changes: no burst', () => {
    prefersReducedMotion()
    const { container } = mount(<FavoriteButton label="Merken" />)
    click(button(container))
    expect(button(container).getAttribute('aria-pressed')).toBe('true')
    expect(burst(container)).toBe(null)
  })

  it('skips the toggle when onClick calls preventDefault()', () => {
    const onSelectedChange = vi.fn()
    const { container } = mount(
      <FavoriteButton label="Merken" onClick={(e) => e.preventDefault()} onSelectedChange={onSelectedChange} />,
    )
    click(button(container))
    expect(button(container).getAttribute('aria-pressed')).toBe('false')
    expect(onSelectedChange).not.toHaveBeenCalled()
  })

  it('shows the press spring, but not when disabled', () => {
    const { container, rerender } = mount(<FavoriteButton label="Merken" />)
    fire(button(container), pointer('pointerdown'))
    expect(button(container).hasAttribute('data-pressed')).toBe(true)
    fire(button(container), pointer('pointerup'))
    rerender(<FavoriteButton label="Merken" disabled />)
    fire(button(container), pointer('pointerdown'))
    expect(button(container).hasAttribute('data-pressed')).toBe(false)
    click(button(container))
    expect(button(container).getAttribute('aria-pressed')).toBe('false')
  })
})
