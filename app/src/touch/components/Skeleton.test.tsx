import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createRef } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { Skeleton, SkeletonGroup, SkeletonText, skeletonLineWidths } from './Skeleton'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const css = readFileSync(join(import.meta.dirname, 'Skeleton.css'), 'utf8')
const reducedBlock = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))

const root = (container: HTMLElement) => container.firstElementChild as HTMLElement
const lines = (container: HTMLElement) => [...container.querySelectorAll<HTMLElement>('.ui-touch-skeleton--line')]
const lineWidth = (line: HTMLElement) => line.style.getPropertyValue('--ui-touch-skeleton-width')

describe('skeletonLineWidths', () => {
  it('fills every line but makes the last one shorter, like the end of a paragraph', () => {
    expect(skeletonLineWidths(3)).toEqual(['100%', '100%', '60%'])
    expect(skeletonLineWidths(2, '40%')).toEqual(['100%', '40%'])
  })

  it('a single line is a full line (there is nothing to be shorter than)', () => {
    expect(skeletonLineWidths(1)).toEqual(['100%'])
  })

  it('always draws at least one whole line', () => {
    expect(skeletonLineWidths(0)).toEqual(['100%'])
    expect(skeletonLineWidths(-4)).toEqual(['100%'])
    expect(skeletonLineWidths(Number.NaN)).toEqual(['100%'])
    expect(skeletonLineWidths(2.8)).toEqual(['100%', '60%'])
  })

  it('caps absurd counts so a typo cannot render thousands of nodes', () => {
    expect(skeletonLineWidths(Infinity)).toHaveLength(1)
    expect(skeletonLineWidths(10_000).length).toBeLessThanOrEqual(50)
  })
})

describe('Skeleton', () => {
  it('is hidden from assistive technology', () => {
    const { container } = mount(<Skeleton />)
    expect(root(container).getAttribute('aria-hidden')).toBe('true')
    expect(root(container).className).toContain('ui-touch-skeleton')
  })

  it('takes numbers as px and strings as CSS lengths', () => {
    const { container, rerender } = mount(<Skeleton width={120} height={16} radius={8} />)
    const style = () => root(container).style
    expect(style().getPropertyValue('--ui-touch-skeleton-width')).toBe('120px')
    expect(style().getPropertyValue('--ui-touch-skeleton-height')).toBe('16px')
    expect(style().getPropertyValue('--ui-touch-skeleton-radius')).toBe('8px')
    rerender(<Skeleton width="60%" height="2em" radius="50%" />)
    expect(style().getPropertyValue('--ui-touch-skeleton-width')).toBe('60%')
    expect(style().getPropertyValue('--ui-touch-skeleton-height')).toBe('2em')
    expect(style().getPropertyValue('--ui-touch-skeleton-radius')).toBe('50%')
  })

  it('leaves unset sizes to the stylesheet defaults and keeps the caller style', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = mount(<Skeleton ref={ref} className="extra" style={{ marginTop: 4 }} />)
    const el = root(container)
    expect(ref.current).toBe(el)
    expect(el.style.getPropertyValue('--ui-touch-skeleton-width')).toBe('')
    expect(el.style.marginTop).toBe('4px')
    expect(el.className).toContain('extra')
  })
})

describe('SkeletonText', () => {
  it('renders three lines by default, the last one shorter', () => {
    const { container } = mount(<SkeletonText />)
    expect(root(container).getAttribute('aria-hidden')).toBe('true')
    expect(lines(container).map(lineWidth)).toEqual(['100%', '100%', '60%'])
  })

  it('follows `lines` and `lastLineWidth`', () => {
    const { container } = mount(<SkeletonText lines={5} lastLineWidth="35%" />)
    const widths = lines(container).map(lineWidth)
    expect(widths).toHaveLength(5)
    expect(widths.at(-1)).toBe('35%')
  })

  it('staggers the shimmer so it runs down the lines like a wave', () => {
    const { container } = mount(<SkeletonText lines={3} />)
    const delays = lines(container).map((line) => parseFloat(line.style.getPropertyValue('--ui-touch-skeleton-delay')))
    expect(delays[0]).toBe(0)
    expect(delays[1]).toBeGreaterThan(delays[0])
    expect(delays[2]).toBeGreaterThan(delays[1])
  })
})

describe('SkeletonGroup', () => {
  it('marks the region busy and names what is loading for screen readers', () => {
    const { container } = mount(
      <SkeletonGroup busyLabel="Beiträge werden geladen">
        <SkeletonText />
      </SkeletonGroup>,
    )
    const group = root(container)
    expect(group.getAttribute('aria-busy')).toBe('true')
    expect(group.querySelector('.ui-touch-visually-hidden')!.textContent).toBe('Beiträge werden geladen')
  })

  it('has a German default label', () => {
    const { container } = mount(<SkeletonGroup />)
    expect(root(container).querySelector('.ui-touch-visually-hidden')!.textContent).toBe('Inhalt lädt')
  })

  it('busy={false}: not busy, no loading text, content shown as is', () => {
    const { container } = mount(
      <SkeletonGroup busy={false}>
        <p>Fertig</p>
      </SkeletonGroup>,
    )
    const group = root(container)
    expect(group.getAttribute('aria-busy')).toBe('false')
    expect(group.querySelector('.ui-touch-visually-hidden')).toBeNull()
    expect(group.textContent).toBe('Fertig')
    // Content that was there from the start does not animate in.
    expect(group.hasAttribute('data-revealed')).toBe(false)
  })

  it('reveals content only after a busy → idle transition, and resets when busy again', () => {
    const { container, rerender } = mount(<SkeletonGroup busy>{null}</SkeletonGroup>)
    const group = () => root(container)
    expect(group().hasAttribute('data-revealed')).toBe(false)
    rerender(
      <SkeletonGroup busy={false}>
        <p>Geladen</p>
      </SkeletonGroup>,
    )
    expect(group().hasAttribute('data-revealed')).toBe(true)
    // Re-rendering while idle keeps the reveal state (no restart).
    rerender(
      <SkeletonGroup busy={false}>
        <p>Geladen</p>
      </SkeletonGroup>,
    )
    expect(group().hasAttribute('data-revealed')).toBe(true)
    rerender(<SkeletonGroup busy>{null}</SkeletonGroup>)
    expect(group().hasAttribute('data-revealed')).toBe(false)
    expect(group().getAttribute('aria-busy')).toBe('true')
  })
})

describe('Skeleton CSS', () => {
  it('shimmers with a transform-driven band, 1.4 s ease-in-out, forever', () => {
    const shimmer = css.match(/@keyframes ui-touch-skeleton-shimmer\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    expect(shimmer).toMatch(/translateX\(-100%\)/)
    expect(shimmer).toMatch(/translateX\(100%\)/)
    expect(css).toMatch(/\.ui-touch-skeleton::after\s*\{[^}]*animation:\s*ui-touch-skeleton-shimmer 1\.4s ease-in-out infinite/)
  })

  it('keeps placeholders visible in forced-colors mode (the tint would be dropped)', () => {
    const start = css.indexOf('@media (forced-colors: active)')
    expect(start).toBeGreaterThan(-1)
    expect(css.slice(start)).toMatch(/\.ui-touch-skeleton\s*\{[^}]*--ui-touch-skeleton-tint:\s*GrayText[^}]*forced-color-adjust:\s*none/)
  })

  it('drops the shimmer under reduced motion (static tint stays)', () => {
    expect(reducedBlock).toMatch(/\.ui-touch-skeleton::after\s*\{[^}]*(animation:\s*none|display:\s*none)/)
  })
})
