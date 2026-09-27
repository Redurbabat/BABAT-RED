import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { ActivityIndicator } from './ActivityIndicator'
import { render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const css = readFileSync(join(import.meta.dirname, 'ActivityIndicator.css'), 'utf8')
const reducedBlock = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))

/** Reads each spoke's rotation (degrees, clockwise) and opacity from the SVG. */
function spokes(container: HTMLElement) {
  return [...container.querySelectorAll('svg rect')].map((rect) => {
    const angle = Number(/rotate\(\s*(-?[\d.]+)/.exec(rect.getAttribute('transform') ?? '')?.[1])
    return { angle: ((angle % 360) + 360) % 360, opacity: Number(rect.getAttribute('opacity')) }
  })
}

describe('ActivityIndicator', () => {
  it('is a status region that announces the German default "Lädt" through visually hidden text', () => {
    const { container } = mount(<ActivityIndicator />)
    const root = container.firstElementChild as HTMLElement
    expect(root.getAttribute('role')).toBe('status')
    const hidden = root.querySelector('.ui-touch-visually-hidden')
    expect(hidden?.textContent).toBe('Lädt')
    // The spinner itself is decoration: only the text is read.
    expect(root.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
    expect(root.textContent).toBe('Lädt')
  })

  it('inserts the label only after the live region exists, so appearing spinners are announced', () => {
    // Screen readers skip a live region that arrives with its text already inside;
    // the text has to change inside a region that is already in the document.
    const host = document.createElement('div')
    document.body.appendChild(host)
    const observer = new MutationObserver(() => {})
    observer.observe(host, { childList: true, subtree: true, characterData: true })
    const reactRoot = createRoot(host)
    act(() => reactRoot.render(<ActivityIndicator label="Liste wird aktualisiert" />))
    const records = observer.takeRecords()
    observer.disconnect()

    const region = host.querySelector('[role="status"]')!
    const inserted = records.findIndex((r) => r.target === host && [...r.addedNodes].includes(region))
    const textArrives = records.findIndex(
      (r) =>
        region.contains(r.target) &&
        r.target !== host &&
        (r.type === 'characterData' || [...r.addedNodes].some((n) => n.nodeType === Node.TEXT_NODE)),
    )
    expect(inserted).toBeGreaterThanOrEqual(0)
    expect(textArrives).toBeGreaterThan(inserted)
    expect(region.textContent).toBe('Liste wird aktualisiert')

    act(() => reactRoot.unmount())
    host.remove()
  })

  it('announces a custom label instead', () => {
    const { container } = mount(<ActivityIndicator label="Fotos werden geladen" />)
    expect(container.querySelector('[role="status"]')!.textContent).toBe('Fotos werden geladen')
  })

  it('draws 20 px for small (default) and 36 px for large', () => {
    const { container, rerender } = mount(<ActivityIndicator />)
    const svg = () => container.querySelector('svg')!
    expect(svg().getAttribute('width')).toBe('20')
    expect(svg().getAttribute('height')).toBe('20')
    expect(container.firstElementChild!.className).toContain('ui-touch-activity--small')
    rerender(<ActivityIndicator size="large" />)
    expect(svg().getAttribute('width')).toBe('36')
    expect(svg().getAttribute('height')).toBe('36')
    expect(container.firstElementChild!.className).toContain('ui-touch-activity--large')
  })

  it('has 8 spokes, 45° apart, with fixed opacities that fade out behind the brightest one', () => {
    const { container } = mount(<ActivityIndicator />)
    const list = spokes(container)
    expect(list).toHaveLength(8)
    expect(list.map((s) => s.angle).sort((a, b) => a - b)).toEqual([0, 45, 90, 135, 180, 225, 270, 315])

    // The glyph turns clockwise, so the trail runs counter-clockwise from the
    // head: 0°, 315°, 270° … 45° must get strictly dimmer.
    const byAngle = new Map(list.map((s) => [s.angle, s.opacity]))
    const trail = [0, 315, 270, 225, 180, 135, 90, 45].map((angle) => byAngle.get(angle)!)
    expect(trail[0]).toBe(1)
    for (let i = 1; i < trail.length; i += 1) expect(trail[i]).toBeLessThan(trail[i - 1])
    // The tail stays visible (the spinner never loses its shape).
    expect(trail[7]).toBeGreaterThanOrEqual(0.2)
  })

  it('with progress, the spokes appear one after another (clockwise from the top) and do not spin', () => {
    const { container, rerender } = mount(<ActivityIndicator progress={0} />)
    const root = container.querySelector('.ui-touch-activity')!
    expect(root.classList.contains('ui-touch-activity--static')).toBe(true)
    expect(spokes(container).every((s) => s.opacity === 0)).toBe(true)
    rerender(<ActivityIndicator progress={3 / 8} />)
    const byAngle = new Map(spokes(container).map((s) => [s.angle, s.opacity]))
    expect(byAngle.get(0)).toBe(1) // first spoke fully in (the head)
    expect(byAngle.get(90)).toBeGreaterThan(0) // third spoke in
    expect(byAngle.get(135)).toBe(0) // fourth not yet
    // Fully pulled: exactly the spinning gradient, so the spin starts without a jump.
    rerender(<ActivityIndicator progress={1} />)
    const full = spokes(container).map((s) => s.opacity)
    rerender(<ActivityIndicator />)
    expect(spokes(container).map((s) => s.opacity)).toEqual(full)
    expect(root.classList.contains('ui-touch-activity--static')).toBe(false)
  })

  it('a static (progress) indicator neither arrives nor spins', () => {
    expect(css).toMatch(/\.ui-touch-activity--static(\s+\.ui-touch-activity-glyph)?\s*[,{][^}]*animation:\s*none/)
  })

  it('turns clockwise in eight 45° jumps per second', () => {
    const spin = css.match(/@keyframes ui-touch-activity-spin\s*\{([\s\S]*?)\n\}/)?.[1] ?? ''
    expect(spin).toMatch(/rotate\(360deg\)/)
    expect(css).toMatch(/animation:\s*ui-touch-activity-spin\s+1s\s+steps\(8,\s*end\)\s+infinite/)
  })

  it('stands still under reduced motion (the text still announces)', () => {
    expect(reducedBlock).toMatch(/\.ui-touch-activity-glyph\s*\{[^}]*animation:\s*none/)
  })

  it('passes className, extra props and ref to the root', () => {
    const ref = createRef<HTMLSpanElement>()
    const { container } = mount(<ActivityIndicator ref={ref} className="extra" data-testid="spin" />)
    const root = container.firstElementChild as HTMLElement
    expect(ref.current).toBe(root)
    expect(root.className).toContain('ui-touch-activity')
    expect(root.className).toContain('extra')
    expect(root.dataset.testid).toBe('spin')
  })
})
