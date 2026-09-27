import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { Cover } from './Cover'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const cover = (container: HTMLElement) => container.querySelector<HTMLElement>('.ui-touch-cover')!

/** The declarations of the first rule whose selector list is exactly `selector`. */
function block(css: string, selector: string) {
  const escaped = selector.replace(/[.[\]()*+?^$|\\]/g, (c) => `\\${c}`)
  return new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? ''
}

describe('Cover', () => {
  it('shows the artwork image with its alt text', () => {
    const { container } = mount(<Cover playing src="/album.jpg" alt="Albumcover: Nachtfahrt" />)
    const root = cover(container)
    const img = root.querySelector('img')!
    expect(img.getAttribute('src')).toBe('/album.jpg')
    expect(img.getAttribute('alt')).toBe('Albumcover: Nachtfahrt')
    expect(root.hasAttribute('role')).toBe(false)
    expect(root.hasAttribute('aria-hidden')).toBe(false)
  })

  it('an image without alt is decorative (alt="")', () => {
    const { container } = mount(<Cover playing={false} src="/album.jpg" />)
    expect(cover(container).querySelector('img')!.getAttribute('alt')).toBe('')
  })

  it('placeholder: a glyph on a gradient, named by alt as one image — otherwise hidden from screen readers', () => {
    const { container, rerender } = mount(<Cover playing={false} alt="Albumcover: Demo" />)
    let root = cover(container)
    expect(root.getAttribute('role')).toBe('img')
    expect(root.getAttribute('aria-label')).toBe('Albumcover: Demo')
    expect(root.querySelector('img')).toBe(null)
    expect(root.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')

    rerender(<Cover playing={false} />)
    root = cover(container)
    expect(root.getAttribute('aria-hidden')).toBe('true')
    expect(root.hasAttribute('role')).toBe(false)
  })

  it('draws the playing state from data-playing, following the prop both ways', () => {
    const { container, rerender } = mount(<Cover playing={false} />)
    expect(cover(container).hasAttribute('data-playing')).toBe(false)
    rerender(<Cover playing />)
    expect(cover(container).hasAttribute('data-playing')).toBe(true)
    rerender(<Cover playing={false} />)
    expect(cover(container).hasAttribute('data-playing')).toBe(false)
  })

  it('passes a custom gradient to --ui-touch-cover-bg and keeps caller styles', () => {
    const { container } = mount(
      <Cover playing gradient="linear-gradient(135deg, teal, navy)" style={{ marginTop: 8 }} />,
    )
    const root = cover(container)
    expect(root.style.getPropertyValue('--ui-touch-cover-bg')).toBe('linear-gradient(135deg, teal, navy)')
    expect(root.style.marginTop).toBe('8px')
  })

  it('sizes: names become modifier classes, numbers a rounded px size, invalid numbers fall back to medium', () => {
    const { container, rerender } = mount(<Cover playing size="large" />)
    expect(cover(container).className).toContain('ui-touch-cover--large')

    rerender(<Cover playing size={119.6} />)
    expect(cover(container).style.getPropertyValue('--ui-touch-cover-size')).toBe('120px')
    expect(cover(container).className).not.toContain('ui-touch-cover--medium')

    for (const bad of [0, -20, Number.NaN, Number.POSITIVE_INFINITY]) {
      rerender(<Cover playing size={bad} />)
      expect(cover(container).style.getPropertyValue('--ui-touch-cover-size')).toBe('')
      expect(cover(container).className).toContain('ui-touch-cover--medium')
    }
  })

  it('CSS: grows on the gentle spring, shrinks on snappy; reduced motion keeps the state visible without scaling', () => {
    const css = readFileSync(join(import.meta.dirname, 'Cover.css'), 'utf8')
    const paused = block(css, '.ui-touch-cover')
    const playing = block(css, '.ui-touch-cover[data-playing]')
    expect(paused).toMatch(/transform:\s*scale\(var\(--ui-touch-cover-paused-scale\)\)/)
    expect(paused).toMatch(/transition:[^;]*transform var\(--ui-spring-snappy-duration\) var\(--ui-spring-snappy\)/)
    expect(playing).toMatch(/transform:\s*none/)
    expect(playing).toMatch(/transition:[^;]*transform var\(--ui-spring-gentle-duration\) var\(--ui-spring-gentle\)/)
    expect(css).toMatch(/--ui-touch-cover-paused-scale:\s*0\.82/)

    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/transform:\s*none/)
    expect(reduced).not.toMatch(/scale\(/)
    // Paused art is dimmed and the deep shadow layer is hidden: the state still reads.
    expect(block(reduced, '.ui-touch-cover-art')).toMatch(/opacity:\s*0\.\d+/)
    expect(block(reduced, '.ui-touch-cover[data-playing] .ui-touch-cover-art')).toMatch(/opacity:\s*1/)
  })
})
