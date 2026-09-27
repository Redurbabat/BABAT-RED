import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { ProgressBar, clampProgress, progressPercent } from './ProgressBar'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const css = readFileSync(join(import.meta.dirname, 'ProgressBar.css'), 'utf8')
const reducedBlock = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))

const bar = (container: HTMLElement) => container.querySelector<HTMLElement>('[role="progressbar"]')!
const fillValue = (container: HTMLElement) =>
  (container.firstElementChild as HTMLElement).style.getPropertyValue('--ui-touch-progress-value')

describe('clampProgress', () => {
  it('keeps values inside 0..1', () => {
    expect(clampProgress(0)).toBe(0)
    expect(clampProgress(0.42)).toBe(0.42)
    expect(clampProgress(1)).toBe(1)
  })

  it('clamps values outside 0..1', () => {
    expect(clampProgress(-0.2)).toBe(0)
    expect(clampProgress(1.7)).toBe(1)
    expect(clampProgress(Infinity)).toBe(1)
    expect(clampProgress(-Infinity)).toBe(0)
  })

  it('treats NaN as "nothing done yet"', () => {
    expect(clampProgress(Number.NaN)).toBe(0)
  })
})

describe('progressPercent', () => {
  it('rounds to whole percent', () => {
    expect(progressPercent(0.424)).toBe(42)
    expect(progressPercent(0.425)).toBe(43)
    expect(progressPercent(0.004)).toBe(0)
    expect(progressPercent(0.5)).toBe(50)
  })

  it('rounds halves up even when floating point lands just below .5', () => {
    // 0.145 * 100 is 14.499999999999998 in JavaScript.
    expect(0.145 * 100).toBeLessThan(14.5)
    expect(progressPercent(0.145)).toBe(15)
    expect(progressPercent(0.285)).toBe(29)
    expect(progressPercent(0.575)).toBe(58)
    expect(progressPercent(0.005)).toBe(1)
  })

  it('only reports 100 when the work is really complete', () => {
    expect(progressPercent(0.996)).toBe(99)
    expect(progressPercent(0.9999)).toBe(99)
    expect(progressPercent(1)).toBe(100)
  })

  it('clamps before rounding', () => {
    expect(progressPercent(2)).toBe(100)
    expect(progressPercent(-1)).toBe(0)
    expect(progressPercent(Number.NaN)).toBe(0)
  })
})

describe('ProgressBar', () => {
  it('exposes a named progressbar with 0..100 and the rounded percent', () => {
    const { container } = mount(<ProgressBar value={0.426} label="Hochladen" />)
    const el = bar(container)
    expect(el.getAttribute('aria-label')).toBe('Hochladen')
    expect(el.getAttribute('aria-valuemin')).toBe('0')
    expect(el.getAttribute('aria-valuemax')).toBe('100')
    expect(el.getAttribute('aria-valuenow')).toBe('43')
  })

  it('clamps out-of-range values for both the fill and assistive technology', () => {
    const { container, rerender } = mount(<ProgressBar value={1.7} label="Laden" />)
    expect(bar(container).getAttribute('aria-valuenow')).toBe('100')
    expect(fillValue(container)).toBe('1')
    rerender(<ProgressBar value={-3} label="Laden" />)
    expect(bar(container).getAttribute('aria-valuenow')).toBe('0')
    expect(fillValue(container)).toBe('0')
  })

  it('moves the fill with the value (the CSS spring animates the transform)', () => {
    const { container, rerender } = mount(<ProgressBar value={0.2} label="Laden" />)
    expect(fillValue(container)).toBe('0.2')
    rerender(<ProgressBar value={0.65} label="Laden" />)
    expect(fillValue(container)).toBe('0.65')
    expect(bar(container).getAttribute('aria-valuenow')).toBe('65')
    expect(container.querySelector('.ui-touch-progress-fill')).not.toBeNull()
  })

  it('marks the finished state only at 100 %', () => {
    const { container, rerender } = mount(<ProgressBar value={0.999} label="Laden" />)
    const root = () => container.firstElementChild as HTMLElement
    expect(root().hasAttribute('data-complete')).toBe(false)
    rerender(<ProgressBar value={1} label="Laden" />)
    expect(root().hasAttribute('data-complete')).toBe(true)
  })

  it('plays the "done" sheen only when 100 % is reached on screen, not when mounted complete', () => {
    const { container, rerender } = mount(<ProgressBar value={1} label="Laden" />)
    const root = () => container.firstElementChild as HTMLElement
    // A list of finished uploads must not all flash at once on mount.
    expect(root().hasAttribute('data-complete')).toBe(true)
    expect(root().hasAttribute('data-just-completed')).toBe(false)
    rerender(<ProgressBar value={0.8} label="Laden" />)
    expect(root().hasAttribute('data-just-completed')).toBe(false)
    rerender(<ProgressBar value={1} label="Laden" />)
    expect(root().hasAttribute('data-just-completed')).toBe(true)
    // Re-rendering at 100 % keeps it (the sheen does not restart).
    rerender(<ProgressBar value={1.2} label="Laden" />)
    expect(root().hasAttribute('data-just-completed')).toBe(true)
    rerender(<ProgressBar value={0.3} label="Laden" />)
    expect(root().hasAttribute('data-just-completed')).toBe(false)
    // The stylesheet keys the sheen on the transition marker, not on the state.
    expect(css).toMatch(/\[data-just-completed\] \.ui-touch-progress-fill::after\s*\{[^}]*animation:\s*ui-touch-progress-done/)
    expect(css).not.toMatch(/\[data-complete\][^{]*::after/)
  })

  it('finishing an indeterminate phase at 100 % counts as reaching it', () => {
    const { container, rerender } = mount(<ProgressBar value={1} label="Laden" indeterminate />)
    const root = () => container.firstElementChild as HTMLElement
    expect(root().hasAttribute('data-complete')).toBe(false)
    rerender(<ProgressBar value={1} label="Laden" />)
    expect(root().hasAttribute('data-complete')).toBe(true)
    expect(root().hasAttribute('data-just-completed')).toBe(true)
  })

  it('indeterminate: no aria-valuenow, a sliding segment instead of the fill', () => {
    const { container, rerender } = mount(<ProgressBar value={0.4} label="Suche" indeterminate />)
    const el = bar(container)
    expect(el.hasAttribute('aria-valuenow')).toBe(false)
    expect(el.hasAttribute('aria-valuetext')).toBe(false)
    expect(el.getAttribute('aria-valuemin')).toBe('0')
    expect(el.getAttribute('aria-valuemax')).toBe('100')
    expect((container.firstElementChild as HTMLElement).hasAttribute('data-indeterminate')).toBe(true)
    expect(container.querySelector('.ui-touch-progress-segment')).not.toBeNull()
    expect(container.querySelector('.ui-touch-progress-fill')).toBeNull()
    // Switching back restores the determinate value.
    rerender(<ProgressBar value={0.4} label="Suche" />)
    expect(bar(container).getAttribute('aria-valuenow')).toBe('40')
    expect(container.querySelector('.ui-touch-progress-segment')).toBeNull()
  })

  it('speaks a custom value text, e.g. sizes instead of percent', () => {
    const { container } = mount(
      <ProgressBar value={0.25} label="Download" valueText={(percent) => `${percent} Prozent, 10 von 40 MB`} />,
    )
    expect(bar(container).getAttribute('aria-valuetext')).toBe('25 Prozent, 10 von 40 MB')
  })

  it('showLabel: visible caption names the bar; the visible percent is not read twice', () => {
    const { container } = mount(<ProgressBar value={0.5} label="Sicherung" showLabel />)
    const el = bar(container)
    expect(el.hasAttribute('aria-label')).toBe(false)
    const labelId = el.getAttribute('aria-labelledby')!
    expect(container.querySelector(`[id="${labelId}"]`)!.textContent).toBe('Sicherung')
    const shown = container.querySelector('.ui-touch-progress-percent')!
    expect(shown.textContent).toBe('50\u00a0%')
    expect(shown.getAttribute('aria-hidden')).toBe('true')
  })

  it('passes ref and extra props to the progressbar, className and style to the wrapper', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = mount(
      <ProgressBar ref={ref} value={0.1} label="Laden" className="extra" style={{ maxWidth: 200 }} aria-describedby="hint" />,
    )
    const root = container.firstElementChild as HTMLElement
    expect(ref.current).toBe(bar(container))
    expect(bar(container).getAttribute('aria-describedby')).toBe('hint')
    expect(root.className).toContain('ui-touch-progress')
    expect(root.className).toContain('extra')
    expect(root.style.maxWidth).toBe('200px')
  })

  it('stays visible in forced-colors mode: fill and segment use system colours', () => {
    const start = css.indexOf('@media (forced-colors: active)')
    expect(start).toBeGreaterThan(-1)
    const block = css.slice(start)
    expect(block).toMatch(/\.ui-touch-progress-track\s*\{[^}]*forced-color-adjust:\s*none/)
    expect(block).toMatch(/--ui-touch-progress-fill:\s*Highlight/)
  })

  it('animates the fill with the snappy spring and freezes the sweep under reduced motion', () => {
    expect(css).toMatch(/\.ui-touch-progress-fill\s*\{[^}]*transition:\s*transform var\(--ui-spring-snappy-duration\) var\(--ui-spring-snappy\)/)
    expect(reducedBlock).toMatch(/\.ui-touch-progress-segment\s*\{[^}]*animation:\s*none/)
  })
})
