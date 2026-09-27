import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { Sheet } from './Sheet'
import { fire, key, pointer, render } from '../test/render'

/** Force prefers-reduced-motion so positions apply synchronously (no rAF timing in tests). */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

let cleanup: (() => void) | undefined
beforeEach(() => {
  mockReducedMotion(true)
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
  Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true })
})
afterEach(() => {
  cleanup?.()
  document.body.innerHTML = ''
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const sheet = () => document.querySelector<HTMLElement>('.ui-touch-sheet')!
const translateY = () => Number(/translate3d\(0,\s*(-?[\d.]+)px/.exec(sheet().style.transform)?.[1])

describe('Sheet', () => {
  it('renders nothing while closed', () => {
    mount(<Sheet open={false} onOpenChange={() => {}} title="Filter" />)
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('is a labelled modal dialog in a portal', () => {
    mount(
      <Sheet open onOpenChange={() => {}} title="Filter" description="Wähle Kategorien">
        <p>Inhalt</p>
      </Sheet>,
    )
    const dialog = document.querySelector('[role="dialog"]')!
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)?.textContent).toBe('Filter')
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)?.textContent).toBe('Wähle Kategorien')
    expect(dialog.closest('.ui-touch-portal')).not.toBeNull()
  })

  it('rests at the first detent: medium = half the viewport', () => {
    mount(<Sheet open onOpenChange={() => {}} title="A" detents={['medium', 'large']} pushBackground={false} />)
    // large = 800 - 10 = 790 tall sheet; medium = 400 visible → translate 390
    expect(sheet().style.height).toBe('790px')
    expect(translateY()).toBe(390)
  })

  it('closes with Escape when dismissible, not otherwise', () => {
    const onOpenChange = vi.fn()
    const view = mount(<Sheet open onOpenChange={onOpenChange} title="A" />)
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    view.unmount()
    cleanup = undefined
    const blocked = vi.fn()
    mount(<Sheet open onOpenChange={blocked} title="B" dismissible={false} />)
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(blocked).not.toHaveBeenCalled()
  })

  it('closes when the scrim is tapped', () => {
    const onOpenChange = vi.fn()
    mount(<Sheet open onOpenChange={onOpenChange} title="A" />)
    ;(document.querySelector('.ui-touch-sheet-scrim') as HTMLElement).click()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('the grabber is a keyboard control: ArrowUp grows, ArrowDown shrinks / closes', () => {
    const onDetentChange = vi.fn()
    const onOpenChange = vi.fn()
    mount(<Sheet open onOpenChange={onOpenChange} onDetentChange={onDetentChange} title="A" />)
    const grabber = document.querySelector('.ui-touch-sheet-grabber') as HTMLElement
    expect(grabber.getAttribute('aria-label')).toBeTruthy()
    fire(grabber, key('keydown', 'ArrowUp'))
    expect(onDetentChange).toHaveBeenLastCalledWith(1)
    fire(grabber, key('keydown', 'ArrowDown'))
    expect(onDetentChange).toHaveBeenLastCalledWith(0)
    fire(grabber, key('keydown', 'ArrowDown'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('follows a drag and snaps to the nearest detent on release', () => {
    const onDetentChange = vi.fn()
    mount(<Sheet open onOpenChange={() => {}} onDetentChange={onDetentChange} title="A" pushBackground={false} />)
    const el = sheet()
    fire(el, pointer('pointerdown', { clientX: 100, clientY: 500 }))
    fire(el, pointer('pointermove', { clientX: 100, clientY: 480 })) // past the 10 px slop → drag starts here
    fire(el, pointer('pointermove', { clientX: 100, clientY: 180 }))
    expect(translateY()).toBe(90) // 390 - 300: the sheet follows the finger 1:1
    fire(el, pointer('pointerup', { clientX: 100, clientY: 180 }))
    expect(onDetentChange).toHaveBeenLastCalledWith(1)
    expect(translateY()).toBe(0)
  })

  it('rubber-bands when dragged past the largest detent', () => {
    mount(<Sheet open onOpenChange={() => {}} title="A" defaultDetent={1} pushBackground={false} />)
    const el = sheet()
    fire(el, pointer('pointerdown', { clientX: 100, clientY: 300 }))
    fire(el, pointer('pointermove', { clientX: 100, clientY: 280 }))
    fire(el, pointer('pointermove', { clientX: 100, clientY: 80 }))
    expect(translateY()).toBeLessThan(0)
    expect(translateY()).toBeGreaterThan(-200) // resisted: less than the 200 px the finger moved
  })

  it('a drag down past the lowest detent closes the sheet', () => {
    const onOpenChange = vi.fn()
    mount(<Sheet open onOpenChange={onOpenChange} title="A" pushBackground={false} />)
    const el = sheet()
    fire(el, pointer('pointerdown', { clientX: 100, clientY: 450 }))
    fire(el, pointer('pointermove', { clientX: 100, clientY: 470 }))
    fire(el, pointer('pointermove', { clientX: 100, clientY: 780 }))
    fire(el, pointer('pointerup', { clientX: 100, clientY: 780 }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('ignores horizontal drags (they belong to carousels inside the sheet)', () => {
    mount(<Sheet open onOpenChange={() => {}} title="A" pushBackground={false} />)
    const el = sheet()
    fire(el, pointer('pointerdown', { clientX: 100, clientY: 500 }))
    fire(el, pointer('pointermove', { clientX: 140, clientY: 505 }))
    fire(el, pointer('pointermove', { clientX: 180, clientY: 300 }))
    expect(translateY()).toBe(390)
  })

  it('pushes the page behind back at the largest detent', () => {
    const page = document.createElement('div')
    page.setAttribute('data-ui-sheet-background', '')
    document.body.appendChild(page)
    mount(<Sheet open onOpenChange={() => {}} title="A" defaultDetent={1} />)
    expect(page.hasAttribute('data-ui-sheet-pushed')).toBe(true)
    expect(Number(page.style.getPropertyValue('--ui-sheet-bg-scale'))).toBeCloseTo((390 - 26) / 390, 5)
  })

  it('does not push the page at the medium detent', () => {
    const page = document.createElement('div')
    page.setAttribute('data-ui-sheet-background', '')
    document.body.appendChild(page)
    mount(<Sheet open onOpenChange={() => {}} title="A" />)
    expect(page.hasAttribute('data-ui-sheet-pushed')).toBe(false)
  })
})

describe('Sheet and the on-screen keyboard', () => {
  it('lifts itself above the keyboard (visual viewport shrinks by more than 60 px)', () => {
    const listeners: Record<string, () => void> = {}
    const vv = { height: 800, offsetTop: 0, addEventListener: (t: string, f: () => void) => (listeners[t] = f), removeEventListener() {} }
    Object.defineProperty(window, 'visualViewport', { value: vv, configurable: true })
    mount(<Sheet open onOpenChange={() => {}} title="Suche" pushBackground={false} />)
    expect(sheet().style.getPropertyValue('--ui-touch-sheet-keyboard')).toBe('0px')
    vv.height = 480 // keyboard of 320 px
    act(() => listeners.resize())
    expect(sheet().style.getPropertyValue('--ui-touch-sheet-keyboard')).toBe('320px')
    vv.height = 760 // just the suggestion bar
    act(() => listeners.resize())
    expect(sheet().style.getPropertyValue('--ui-touch-sheet-keyboard')).toBe('0px')
    Object.defineProperty(window, 'visualViewport', { value: undefined, configurable: true })
  })
})
