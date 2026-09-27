import { afterEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { PullToRefresh } from './PullToRefresh'
import { fire, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const area = () => document.querySelector<HTMLElement>('.ui-touch-ptr')!
const offset = () => Number(/translateY\((-?[\d.]+)px\)/.exec(document.querySelector<HTMLElement>('.ui-touch-ptr-content')!.style.transform)?.[1])

function pull(dy: number, dx = 0) {
  fire(area(), pointer('pointerdown', { clientX: 100, clientY: 100 }))
  fire(area(), pointer('pointermove', { clientX: 100 + Math.sign(dx) * 12, clientY: 100 + Math.sign(dy) * 12 }))
  fire(area(), pointer('pointermove', { clientX: 100 + dx, clientY: 112 + dy }))
}

describe('PullToRefresh', () => {
  it('is a labelled region', () => {
    mount(
      <PullToRefresh onRefresh={() => {}} label="Posteingang">
        <p>Liste</p>
      </PullToRefresh>,
    )
    expect(area().getAttribute('role')).toBe('region')
    expect(area().getAttribute('aria-label')).toBe('Posteingang')
  })

  it('shows the kit ActivityIndicator: spokes appear while pulling, it spins once armed', () => {
    mount(<PullToRefresh onRefresh={() => {}}>x</PullToRefresh>)
    const indicator = () => document.querySelector('.ui-touch-ptr-indicator .ui-touch-activity')!
    expect(indicator()).not.toBeNull()
    expect(indicator().closest('[aria-hidden="true"]')).not.toBeNull() // the region announces, not the spinner
    pull(20)
    expect(indicator().classList.contains('ui-touch-activity--static')).toBe(true)
    pull(200)
    expect(indicator().classList.contains('ui-touch-activity--static')).toBe(false)
  })

  it('follows a pull softly and springs back without refreshing when released early', () => {
    const onRefresh = vi.fn()
    mount(<PullToRefresh onRefresh={onRefresh}>x</PullToRefresh>)
    pull(50)
    expect(offset()).toBeGreaterThan(20)
    expect(offset()).toBeLessThan(50)
    fire(area(), pointer('pointerup'))
    expect(onRefresh).not.toHaveBeenCalled()
    expect(offset()).toBe(0)
  })

  it('a long pull arms, refreshes, rests on the spinner, then returns and announces', async () => {
    let resolve!: () => void
    const onRefresh = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    mount(<PullToRefresh onRefresh={onRefresh}>x</PullToRefresh>)
    pull(160)
    expect(area().dataset.phase).toBe('armed')
    fire(area(), pointer('pointerup'))
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(area().getAttribute('aria-busy')).toBe('true')
    expect(offset()).toBe(52)
    expect(document.querySelector('[aria-live]')!.textContent).toBe('Wird aktualisiert')
    await act(async () => resolve())
    expect(offset()).toBe(0)
    expect(document.querySelector('[aria-live]')!.textContent).toBe('Aktualisiert')
  })

  it('does not start while the content is scrolled down', () => {
    const onRefresh = vi.fn()
    mount(<PullToRefresh onRefresh={onRefresh}>x</PullToRefresh>)
    area().scrollTop = 30
    Object.defineProperty(area(), 'scrollTop', { value: 30, configurable: true })
    pull(160)
    fire(area(), pointer('pointerup'))
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('leaves an upward drag to native scrolling (does not capture the pointer)', () => {
    const capture = vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockImplementation(() => {})
    mount(<PullToRefresh onRefresh={() => {}}>x</PullToRefresh>)
    pull(-160)
    expect(capture).not.toHaveBeenCalled()
    pull(160)
    expect(capture).toHaveBeenCalledTimes(1)
    capture.mockRestore()
  })

  it('ignores sideways drags and upward scrolls', () => {
    const onRefresh = vi.fn()
    mount(<PullToRefresh onRefresh={onRefresh}>x</PullToRefresh>)
    pull(20, 160)
    fire(area(), pointer('pointerup'))
    pull(-160)
    fire(area(), pointer('pointerup'))
    expect(onRefresh).not.toHaveBeenCalled()
    expect(offset()).toBe(0)
  })
})
