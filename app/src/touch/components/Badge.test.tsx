import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Badge, BadgeAnchor, formatBadgeCount } from './Badge'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const face = (container: HTMLElement) => container.querySelector<HTMLElement>('.ui-touch-badge-face')

describe('formatBadgeCount', () => {
  it('shows the number up to max and "max+" above it', () => {
    expect(formatBadgeCount(1)).toBe('1')
    expect(formatBadgeCount(99)).toBe('99')
    expect(formatBadgeCount(100)).toBe('99+')
    expect(formatBadgeCount(12, 9)).toBe('9+')
    expect(formatBadgeCount(1000, 999)).toBe('999+')
    expect(formatBadgeCount(Infinity)).toBe('99+')
  })

  it('hides zero (null) unless showZero is set', () => {
    expect(formatBadgeCount(0)).toBeNull()
    expect(formatBadgeCount(0, 99, true)).toBe('0')
  })

  it('treats negative, fractional and invalid input safely', () => {
    expect(formatBadgeCount(-3)).toBeNull()
    expect(formatBadgeCount(-3, 99, true)).toBe('0')
    expect(formatBadgeCount(2.9)).toBe('2')
    expect(formatBadgeCount(0.4)).toBeNull()
    expect(formatBadgeCount(Number.NaN)).toBeNull()
    expect(formatBadgeCount(Number.NaN, 99, true)).toBeNull()
  })

  it('never uses a max below 1 and ignores fractions in max', () => {
    expect(formatBadgeCount(5, 0)).toBe('1+')
    expect(formatBadgeCount(10, 9.8)).toBe('9+')
    expect(formatBadgeCount(9, 9.8)).toBe('9')
    // Infinity means "no cap"; an invalid max falls back to the default 99.
    expect(formatBadgeCount(12345, Infinity)).toBe('12345')
    expect(formatBadgeCount(150, Number.NaN)).toBe('99+')
  })
})

describe('Badge', () => {
  it('shows the formatted count, respecting max', () => {
    const { container, rerender } = mount(<Badge count={7} />)
    expect(face(container)!.textContent).toBe('7')
    rerender(<Badge count={250} max={99} />)
    expect(face(container)!.textContent).toBe('99+')
  })

  it('renders nothing for 0 unless showZero', () => {
    const { container, rerender } = mount(<Badge count={0} />)
    expect(container.innerHTML).toBe('')
    rerender(<Badge count={0} showZero />)
    expect(face(container)!.textContent).toBe('0')
  })

  it('renders a dot (no text) and a text badge', () => {
    const { container, rerender } = mount(<Badge dot />)
    const root = container.firstElementChild!
    expect(root.className).toContain('ui-touch-badge--dot')
    expect(face(container)!.textContent).toBe('')
    rerender(<Badge>Neu</Badge>)
    expect(face(container)!.textContent).toBe('Neu')
  })

  it('maps tone to a modifier class, danger by default', () => {
    const { container, rerender } = mount(<Badge count={1} />)
    expect(container.firstElementChild!.className).toContain('ui-touch-badge--danger')
    rerender(<Badge count={1} tone="neutral" />)
    expect(container.firstElementChild!.className).toContain('ui-touch-badge--neutral')
  })

  it('reads the label to assistive tech instead of the bare number', () => {
    const { container } = mount(<Badge count={3} label="3 ungelesene Nachrichten" />)
    const root = container.firstElementChild!
    expect(root.getAttribute('aria-hidden')).toBeNull()
    expect(face(container)!.getAttribute('aria-hidden')).toBe('true')
    const hidden = root.querySelector('.ui-touch-visually-hidden')!
    expect(hidden.textContent).toBe('3 ungelesene Nachrichten')
  })

  it('is hidden from assistive tech when purely decorative (count or dot without label)', () => {
    const { container, rerender } = mount(<Badge count={3} />)
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('true')
    rerender(<Badge dot />)
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('true')
    // Text is meaningful on its own, so it stays readable.
    rerender(<Badge>Neu</Badge>)
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBeNull()
  })

  it('does not pop on first render, pops (restarted) on every count change', () => {
    const { container, rerender } = mount(<Badge count={1} />)
    const first = face(container)!
    expect(first.hasAttribute('data-pop')).toBe(false)

    rerender(<Badge count={2} />)
    const second = face(container)!
    expect(second.getAttribute('data-pop')).toBe('bump')
    // A fresh element restarts the keyframes even mid-animation.
    expect(second).not.toBe(first)

    rerender(<Badge count={3} />)
    const third = face(container)!
    expect(third.getAttribute('data-pop')).toBe('bump')
    expect(third).not.toBe(second)

    // Same count again (parent re-render): no new pop.
    rerender(<Badge count={3} />)
    expect(face(container)).toBe(third)
  })

  it('grows in (enter) when it appears after being hidden', () => {
    const { container, rerender } = mount(<Badge count={0} />)
    expect(face(container)).toBeNull()
    rerender(<Badge count={4} />)
    expect(face(container)!.getAttribute('data-pop')).toBe('enter')
    rerender(<Badge count={0} />)
    expect(face(container)).toBeNull()
    rerender(<Badge dot />)
    expect(face(container)!.getAttribute('data-pop')).toBe('enter')
  })

  it('pops 1 → 1.25 → 1 with the bouncy spring and turns the pop off under reduced motion', () => {
    const css = readFileSync(join(import.meta.dirname, 'Badge.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).toMatch(/--ui-touch-badge-pop-scale:\s*1\.25/)
    // Browsers ignore var() as a per-keyframe timing function (Chromium falls
    // back to `ease`), so the spring token must be the animation's own easing.
    for (const [, name, body] of css.matchAll(/@keyframes\s+([\w-]+)\s*\{([\s\S]*?)\n\}/g)) {
      expect(body, `@keyframes ${name}`).not.toMatch(/animation-timing-function:[^;]*var\(/)
    }
    const bumpRule = css.match(/\.ui-touch-badge-face\[data-pop='bump'\]\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(bumpRule).toMatch(/ui-touch-badge-bump\s+var\(--ui-spring-bouncy-duration\)\s+var\(--ui-spring-bouncy\)/)
    const bump = css.match(/@keyframes ui-touch-badge-bump\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    expect(bump).toMatch(/from\s*\{[^}]*scale\(var\(--ui-touch-badge-pop-scale\)\)/)
    expect(bump).toMatch(/to\s*\{[^}]*scale\(1\)/)
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/\.ui-touch-badge-face\[data-pop='bump'\][^{]*\{[^}]*animation:\s*none/)
  })

  it('survives a NaN count (hidden, no endless re-render) and recovers', () => {
    const { container, rerender } = mount(<Badge count={Number.NaN} />)
    expect(container.innerHTML).toBe('')
    rerender(<Badge count={Number.NaN} />)
    expect(container.innerHTML).toBe('')
    rerender(<Badge count={2} />)
    expect(face(container)!.textContent).toBe('2')
    expect(face(container)!.getAttribute('data-pop')).toBe('enter')
  })

  it('keeps an aria-hidden the caller sets (e.g. the text is already in the control name)', () => {
    const { container, rerender } = mount(<Badge aria-hidden>Neu</Badge>)
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('true')
    rerender(<Badge count={4} aria-hidden={false} />)
    expect(container.firstElementChild!.getAttribute('aria-hidden')).toBe('false')
  })
})

describe('BadgeAnchor', () => {
  it('wraps the child and puts the badge in a top-end slot that does not catch taps', () => {
    const { container } = mount(
      <BadgeAnchor badge={<Badge count={5} />}>
        <button type="button" aria-label="Mitteilungen, 5 neu">
          x
        </button>
      </BadgeAnchor>,
    )
    const anchor = container.firstElementChild!
    expect(anchor.className).toContain('ui-touch-badge-anchor')
    expect(anchor.querySelector('button')).not.toBeNull()
    const slot = anchor.querySelector('.ui-touch-badge-anchor-slot')!
    expect(slot.querySelector('.ui-touch-badge')!.textContent).toBe('5')
    expect(slot.contains(anchor.querySelector('button'))).toBe(false)

    const css = readFileSync(join(import.meta.dirname, 'Badge.css'), 'utf8')
    expect(css).toMatch(/\.ui-touch-badge-anchor-slot\s*\{[^}]*pointer-events:\s*none/)
  })

  it('moves the badge onto the rim for circular children', () => {
    const { container, rerender } = mount(
      <BadgeAnchor badge={<Badge dot />}>
        <span>A</span>
      </BadgeAnchor>,
    )
    expect(container.firstElementChild!.className).not.toContain('ui-touch-badge-anchor--circle')
    rerender(
      <BadgeAnchor badge={<Badge dot />} overlap="circle">
        <span>A</span>
      </BadgeAnchor>,
    )
    expect(container.firstElementChild!.className).toContain('ui-touch-badge-anchor--circle')
  })
})
