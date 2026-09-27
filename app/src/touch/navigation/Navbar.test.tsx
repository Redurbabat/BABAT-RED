import { act, useRef } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Navbar, type NavbarProps } from './Navbar'
import { fire, key, pointer, render } from '../test/render'

/** Force prefers-reduced-motion on or off for useReducedMotion. */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

// Animation frames are queued by hand, so a test decides when a frame runs.
let frames: FrameRequestCallback[] = []
function flushFrames() {
  act(() => {
    const due = frames
    frames = []
    due.forEach((callback) => callback(performance.now()))
  })
}

let cleanup: (() => void) | undefined
beforeEach(() => {
  mockReducedMotion(false)
  frames = []
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    frames.push(callback)
    return frames.length
  })
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
})
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  vi.restoreAllMocks()
  vi.useRealTimers()
  document.body.innerHTML = ''
})

type ScreenProps = Omit<NavbarProps, 'scrollRef' | 'title'> & { title?: string }

/** A scroll container with the navbar as its first child, like a real screen. */
function Screen(props: ScreenProps) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div ref={ref} className="scroller">
      <Navbar title="Mitteilungen" scrollRef={ref} {...props} />
      <p>Inhalt</p>
    </div>
  )
}

function mount(props: ScreenProps = {}) {
  const view = render(<Screen {...props} />)
  cleanup = view.unmount
  const scroller = view.container.querySelector<HTMLElement>('.scroller')!
  const header = view.container.querySelector<HTMLElement>('header')!
  const scrollTo = vi.fn()
  scroller.scrollTo = scrollTo as unknown as typeof scroller.scrollTo
  setGeometry(scroller, { scrollHeight: 1000, clientHeight: 600 })
  return { ...view, scroller, header, scrollTo }
}

function setGeometry(el: HTMLElement, { scrollHeight, clientHeight }: { scrollHeight: number; clientHeight: number }) {
  Object.defineProperty(el, 'scrollHeight', { value: scrollHeight, configurable: true })
  Object.defineProperty(el, 'clientHeight', { value: clientHeight, configurable: true })
}

/** Moves the scroll position (negative = rubber-band overscroll on iOS) and fires `scroll`. */
function scrollTo(el: HTMLElement, top: number) {
  Object.defineProperty(el, 'scrollTop', { value: top, configurable: true, writable: true })
  fire(el, new Event('scroll'))
}

const collapse = (header: HTMLElement) => Number(header.style.getPropertyValue('--ui-touch-navbar-collapse'))
const stretch = (header: HTMLElement) => Number(header.style.getPropertyValue('--ui-touch-navbar-stretch'))

describe('Navbar structure and semantics', () => {
  it('exposes exactly one h1 (the large title) and hides the small bar title from assistive tech', () => {
    const { container, header } = mount()
    const headings = container.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(headings[0].textContent).toBe('Mitteilungen')
    expect(header.contains(headings[0])).toBe(true)
    const small = container.querySelector('.ui-touch-navbar-title')!
    expect(small.textContent).toBe('Mitteilungen')
    expect(small.getAttribute('aria-hidden')).toBe('true')
    expect(header.hasAttribute('data-large')).toBe(true)
  })

  it('without a large title the bar title itself is the h1', () => {
    const { container, header } = mount({ largeTitle: false })
    const headings = container.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(headings[0].classList.contains('ui-touch-navbar-title')).toBe(true)
    expect(headings[0].hasAttribute('aria-hidden')).toBe(false)
    expect(container.querySelector('.ui-touch-navbar-large')).toBeNull()
    expect(header.hasAttribute('data-large')).toBe(false)
  })

  it('headingLevel sets the level for screens embedded in a larger page (one h1 per page)', () => {
    const first = mount({ headingLevel: 2 })
    expect(first.container.querySelectorAll('h1')).toHaveLength(0)
    const h2 = first.container.querySelectorAll('h2')
    expect(h2).toHaveLength(1)
    expect(h2[0].textContent).toBe('Mitteilungen')
    first.unmount()
    const inline = mount({ headingLevel: 3, largeTitle: false })
    expect(inline.container.querySelector('h3.ui-touch-navbar-title')).not.toBeNull()
  })

  it('renders a back button with a chevron and the label as its accessible name', () => {
    const onBack = vi.fn()
    const { container } = mount({ backLabel: 'Einstellungen', onBack })
    const back = container.querySelector<HTMLButtonElement>('.ui-touch-navbar-back')!
    expect(back.tagName).toBe('BUTTON')
    expect(back.type).toBe('button')
    expect(back.getAttribute('aria-label')).toBe('Einstellungen')
    expect(back.textContent).toContain('Einstellungen')
    expect(back.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    back.click()
    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('names the back button "Zurück" when no label is given, and shows no back button without onBack', () => {
    const first = mount({ onBack: () => {} })
    expect(first.container.querySelector('.ui-touch-navbar-back')?.getAttribute('aria-label')).toBe('Zurück')
    first.unmount()
    cleanup = undefined
    const second = mount({ backLabel: 'Liste' })
    expect(second.container.querySelector('.ui-touch-navbar-back')).toBeNull()
  })

  it('the back button shows press feedback while a finger is down', () => {
    const { container } = mount({ onBack: () => {} })
    const back = container.querySelector<HTMLElement>('.ui-touch-navbar-back')!
    const down = pointer('pointerdown')
    Object.defineProperty(down, 'timeStamp', { value: 1000 })
    fire(back, down)
    expect(back.hasAttribute('data-pressed')).toBe(true)
    const up = pointer('pointerup')
    Object.defineProperty(up, 'timeStamp', { value: 1080 })
    fire(back, up)
    expect(back.hasAttribute('data-pressed')).toBe(false)
    fire(back, key('keydown', 'Enter'))
    expect(back.hasAttribute('data-pressed')).toBe(true)
  })

  it('puts leading, trailing and the extra row where they belong', () => {
    const { container } = mount({
      leading: <button type="button">Bearbeiten</button>,
      trailing: <button type="button" aria-label="Neu" />,
      children: <input type="search" aria-label="Suchen" />,
    })
    expect(container.querySelector('.ui-touch-navbar-leading')?.textContent).toBe('Bearbeiten')
    expect(container.querySelector('.ui-touch-navbar-trailing button')?.getAttribute('aria-label')).toBe('Neu')
    const extra = container.querySelector('.ui-touch-navbar-accessory')!
    expect(extra.querySelector('input[type="search"]')).not.toBeNull()
    // The extra row follows the large title in the scroll flow, outside the sticky bar.
    expect(container.querySelector('.ui-touch-navbar-bar')!.contains(extra)).toBe(false)
  })
})

describe('Navbar collapse on scroll', () => {
  it('starts expanded and writes the collapse progress once per animation frame', () => {
    const { scroller, header } = mount()
    flushFrames()
    expect(collapse(header)).toBe(0)
    expect(stretch(header)).toBe(1)
    const requested = vi.mocked(window.requestAnimationFrame).mock.calls.length
    scrollTo(scroller, 10)
    scrollTo(scroller, 20)
    scrollTo(scroller, 26)
    // Three scroll events, one frame: the listener is rAF-throttled.
    expect(vi.mocked(window.requestAnimationFrame).mock.calls.length - requested).toBe(1)
    expect(collapse(header)).toBe(0) // nothing written before the frame
    flushFrames()
    expect(collapse(header)).toBeCloseTo(0.5, 3) // 26 of the 52 px large title
    scrollTo(scroller, 300)
    flushFrames()
    expect(collapse(header)).toBe(1)
  })

  it('marks the bar collapsed past halfway (for the reduced-motion switch and styling)', () => {
    const { scroller, header } = mount()
    scrollTo(scroller, 20)
    flushFrames()
    expect(header.hasAttribute('data-collapsed')).toBe(false)
    scrollTo(scroller, 40)
    flushFrames()
    expect(header.hasAttribute('data-collapsed')).toBe(true)
    scrollTo(scroller, 0)
    flushFrames()
    expect(header.hasAttribute('data-collapsed')).toBe(false)
  })

  it('collapses fully on short pages that cannot scroll the whole title height', () => {
    const { scroller, header } = mount()
    setGeometry(scroller, { scrollHeight: 630, clientHeight: 600 }) // only 30 px of scroll
    scrollTo(scroller, 30)
    flushFrames()
    expect(collapse(header)).toBe(1)
  })

  it('stretches the large title when pulled past the top', () => {
    const { scroller, header } = mount()
    scrollTo(scroller, -60)
    flushFrames()
    expect(stretch(header)).toBeGreaterThan(1)
    expect(stretch(header)).toBeLessThanOrEqual(1.12)
    expect(collapse(header)).toBe(0)
  })

  it('does not stretch under reduced motion', () => {
    mockReducedMotion(true)
    const { scroller, header } = mount()
    scrollTo(scroller, -60)
    flushFrames()
    expect(stretch(header)).toBe(1)
  })

  it('follows the page itself when the scroll container is the document (events arrive on document)', () => {
    const root = document.documentElement
    expect(document.scrollingElement).toBe(root)
    function Page() {
      const ref = useRef<HTMLElement | null>(root)
      return <Navbar title="Seite" scrollRef={ref} />
    }
    const view = render(<Page />)
    cleanup = () => {
      view.unmount()
      for (const prop of ['scrollTop', 'scrollHeight', 'clientHeight']) Reflect.deleteProperty(root, prop)
    }
    const header = view.container.querySelector<HTMLElement>('header')!
    const spy = vi.fn()
    root.scrollTo = spy as unknown as typeof root.scrollTo
    flushFrames() // nothing pending: the next frame must come from the scroll event
    setGeometry(root, { scrollHeight: 2000, clientHeight: 800 })
    Object.defineProperty(root, 'scrollTop', { value: 39, configurable: true, writable: true })
    // A scrolling viewport fires scroll / scrollend at the Document, not at <html>.
    act(() => {
      document.dispatchEvent(new Event('scroll', { bubbles: true }))
    })
    flushFrames()
    expect(collapse(header)).toBeCloseTo(0.75, 3)
    act(() => {
      document.dispatchEvent(new Event('scrollend', { bubbles: true }))
    })
    expect(spy).toHaveBeenLastCalledWith({ top: 52, behavior: 'smooth' })
  })

  it('stops listening when unmounted', () => {
    const { scroller, unmount } = mount()
    flushFrames() // nothing pending, so any later request would come from a live listener
    unmount()
    cleanup = undefined
    const before = vi.mocked(window.requestAnimationFrame).mock.calls.length
    scrollTo(scroller, 40)
    expect(vi.mocked(window.requestAnimationFrame).mock.calls.length).toBe(before)
  })
})

describe('Navbar snap when scrolling stops', () => {
  it('on scrollend finishes a half-way collapse: back open below half, closed above', () => {
    const { scroller, scrollTo: spy } = mount()
    scrollTo(scroller, 20)
    fire(scroller, new Event('scrollend'))
    expect(spy).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
    scrollTo(scroller, 40)
    fire(scroller, new Event('scrollend'))
    expect(spy).toHaveBeenLastCalledWith({ top: 52, behavior: 'smooth' })
  })

  it('leaves resting positions alone (fully open, fully collapsed, further down)', () => {
    const { scroller, scrollTo: spy } = mount()
    for (const top of [0, 52, 400]) {
      scrollTo(scroller, top)
      fire(scroller, new Event('scrollend'))
    }
    expect(spy).not.toHaveBeenCalled()
  })

  it('snaps within what a short page can scroll', () => {
    const { scroller, scrollTo: spy } = mount()
    setGeometry(scroller, { scrollHeight: 630, clientHeight: 600 })
    scrollTo(scroller, 20)
    fire(scroller, new Event('scrollend'))
    expect(spy).toHaveBeenLastCalledWith({ top: 30, behavior: 'smooth' })
  })

  it('jumps instead of scrolling smoothly under reduced motion', () => {
    mockReducedMotion(true)
    const { scroller, scrollTo: spy } = mount()
    scrollTo(scroller, 40)
    fire(scroller, new Event('scrollend'))
    expect(spy).toHaveBeenLastCalledWith({ top: 52, behavior: 'auto' })
  })

  it('can be switched off, and never snaps an inline (small) title', () => {
    const first = mount({ snap: false })
    scrollTo(first.scroller, 20)
    fire(first.scroller, new Event('scrollend'))
    expect(first.scrollTo).not.toHaveBeenCalled()
    first.unmount()
    cleanup = undefined
    const second = mount({ largeTitle: false })
    scrollTo(second.scroller, 20)
    fire(second.scroller, new Event('scrollend'))
    expect(second.scrollTo).not.toHaveBeenCalled()
  })

  describe('without scrollend support (fallback: 120 ms after the last scroll)', () => {
    let saved: PropertyDescriptor | undefined
    beforeEach(() => {
      saved = Object.getOwnPropertyDescriptor(window, 'onscrollend')
      Reflect.deleteProperty(window, 'onscrollend')
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    })
    afterEach(() => {
      if (saved) Object.defineProperty(window, 'onscrollend', saved)
    })

    it('snaps once scrolling has been quiet for 120 ms', () => {
      expect('onscrollend' in window).toBe(false)
      const { scroller, scrollTo: spy } = mount()
      scrollTo(scroller, 10)
      act(() => vi.advanceTimersByTime(100))
      scrollTo(scroller, 40) // still scrolling: the timer restarts
      act(() => vi.advanceTimersByTime(100))
      expect(spy).not.toHaveBeenCalled()
      act(() => vi.advanceTimersByTime(30))
      expect(spy).toHaveBeenCalledWith({ top: 52, behavior: 'smooth' })
    })

    it('waits while a finger still rests on the page, then snaps after it lifts', () => {
      const { scroller, scrollTo: spy } = mount()
      fire(scroller, new Event('touchstart'))
      scrollTo(scroller, 20)
      act(() => vi.advanceTimersByTime(500))
      expect(spy).not.toHaveBeenCalled()
      fire(scroller, new Event('touchend'))
      act(() => vi.advanceTimersByTime(130))
      expect(spy).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    })
  })
})
