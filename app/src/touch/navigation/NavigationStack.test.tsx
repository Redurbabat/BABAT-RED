import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { NavigationStack, useStackNavigation, type StackNavigation, type StackScreen } from './NavigationStack'
import { fire, pointer, render } from '../test/render'

/** Force prefers-reduced-motion (reduced = positions apply synchronously, no rAF timing). */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

// happy-dom has no layout: every element is 390 px wide and starts at x = 0.
const WIDTH = 390
const originalWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth')
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, get: () => WIDTH })
})
afterAll(() => {
  if (originalWidth) Object.defineProperty(HTMLElement.prototype, 'clientWidth', originalWidth)
})

let cleanup: (() => void) | undefined
beforeEach(() => mockReducedMotion(true))
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  vi.useRealTimers()
  document.body.innerHTML = ''
})

function mount(ui: ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

/** A screen with a back button (when it can go back), a heading and an optional "Weiter" button. */
function screen(id: string, title: string, next?: () => StackScreen): StackScreen {
  return {
    id,
    title,
    render: (nav) => (
      <div>
        {nav.canGoBack && (
          <button type="button" aria-label="Zurück" onClick={nav.pop}>
            Zurück
          </button>
        )}
        <h1>{title}</h1>
        <p className="depth">Ebene {nav.depth}</p>
        {next && (
          <button type="button" onClick={() => nav.push(next())}>
            Weiter
          </button>
        )}
      </div>
    ),
  }
}

const info = () => screen('info', 'Info')
const details = () => screen('details', 'Details', info)
const start = () => screen('start', 'Start', details)

const root = () => document.querySelector<HTMLElement>('.ui-touch-stack')!
const pages = () => Array.from(document.querySelectorAll<HTMLElement>('.ui-touch-stack-page'))
const top = () => document.querySelector<HTMLElement>('.ui-touch-stack-page[data-slot="top"]')!
const below = () => document.querySelector<HTMLElement>('.ui-touch-stack-page[data-slot="below"]')
const active = () => pages().find((p) => !p.hasAttribute('inert'))!
const titleOf = (page: Element | null | undefined) => page?.querySelector('h1')?.textContent
const live = () => document.querySelector('[aria-live="polite"]')!
const x = (el: HTMLElement | null) => Number(/translate3d\((-?[\d.]+)px/.exec(el?.style.transform ?? '')?.[1])

function button(label: string, scope: ParentNode = active()) {
  return Array.from(scope.querySelectorAll<HTMLButtonElement>('button')).find((b) => b.textContent === label)!
}
function click(label: string) {
  act(() => button(label).click())
}

/** Pointer event with a realistic timestamp (React replaces 0 with Date.now()). */
function at(type: string, t: number, clientX: number, clientY = 300, target?: Element, init: PointerEventInit = {}) {
  const event = pointer(type, { clientX, clientY, isPrimary: true, ...init })
  Object.defineProperty(event, 'timeStamp', { value: t })
  fire(target ?? active().querySelector('h1')!, event)
}

/** Drags from (fromX, 300) by dx/dy in 16 ms steps over `ms`; slow by default so the distance decides. */
function swipe(fromX: number, dx: number, { dy = 0, ms = 400, release = true, target }: { dy?: number; ms?: number; release?: boolean; target?: Element } = {}) {
  const el = target ?? active().querySelector('h1')!
  const steps = Math.max(2, Math.round(ms / 16))
  const t0 = 1000
  at('pointerdown', t0, fromX, 300, el)
  for (let i = 1; i <= steps; i += 1) at('pointermove', t0 + i * 16, fromX + (dx * i) / steps, 300 + (dy * i) / steps, el)
  if (release) at('pointerup', t0 + steps * 16 + 8, fromX + dx, 300 + dy, el)
}

describe('NavigationStack', () => {
  it('shows the initial screen as the only, active page', () => {
    mount(<NavigationStack initial={start()} label="Einstellungen" />)
    expect(pages()).toHaveLength(1)
    expect(titleOf(active())).toBe('Start')
    expect(active().querySelector('.depth')?.textContent).toBe('Ebene 1')
    expect(button('Zurück', document)).toBeUndefined()
    // Nothing is announced and focus is not taken on first render.
    expect(live().textContent).toBe('')
    expect(document.activeElement).toBe(document.body)
  })

  it('push shows the new screen, announces its title and moves focus to its heading', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    expect(titleOf(top())).toBe('Details')
    expect(titleOf(active())).toBe('Details')
    expect(active().querySelector('.depth')?.textContent).toBe('Ebene 2')
    expect(live().textContent).toBe('Details')
    const heading = top().querySelector('h1')!
    expect(document.activeElement).toBe(heading)
    expect(heading.getAttribute('tabindex')).toBe('-1')
  })

  it('keeps the page below mounted but inert and hidden from assistive tech', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    expect(pages()).toHaveLength(2)
    expect(titleOf(below())).toBe('Start')
    expect(below()!.hasAttribute('inert')).toBe(true)
    expect(below()!.getAttribute('aria-hidden')).toBe('true')
    expect(top().hasAttribute('inert')).toBe(false)
    expect(top().getAttribute('aria-hidden')).toBeNull()
  })

  it('renders at most the top two screens', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    click('Weiter')
    expect(pages().map(titleOf)).toEqual(['Details', 'Info'])
    expect(titleOf(active())).toBe('Info')
    expect(active().querySelector('.depth')?.textContent).toBe('Ebene 3')
  })

  it('pop returns to the previous screen, announces it and focuses its heading', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    click('Zurück')
    expect(titleOf(active())).toBe('Start')
    expect(live().textContent).toBe('Start')
    expect(document.activeElement).toBe(active().querySelector('h1'))
    expect(button('Zurück', active())).toBeUndefined()
  })

  it('under reduced motion push and pop cross-fade instead of sliding', () => {
    vi.useFakeTimers()
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    expect(top().getAttribute('data-fade')).toBe('in')
    expect(x(top())).toBeNaN() // no travel
    click('Zurück')
    // The popped page fades out on top, then leaves the DOM.
    expect(titleOf(top())).toBe('Details')
    expect(top().getAttribute('data-fade')).toBe('out')
    expect(top().hasAttribute('inert')).toBe(true)
    act(() => vi.advanceTimersByTime(220))
    expect(pages().map(titleOf)).toEqual(['Start'])
  })

  it('exposes the navigation to nested components via useStackNavigation', () => {
    function DeepLink() {
      const nav = useStackNavigation()
      return (
        <button type="button" onClick={() => nav.push(screen('deep', 'Tief'))}>
          Tiefer
        </button>
      )
    }
    mount(<NavigationStack initial={{ id: 'a', title: 'A', render: () => <DeepLink /> }} />)
    click('Tiefer')
    expect(titleOf(active())).toBe('Tief')
  })

  it('does not take focus from outside the stack when the screen changes (still announces)', () => {
    let nav: StackNavigation | undefined
    function Grab() {
      nav = useStackNavigation()
      return <h1>A</h1>
    }
    mount(
      <>
        <button type="button" className="outside">
          Draussen
        </button>
        <NavigationStack initial={{ id: 'a', title: 'A', render: () => <Grab /> }} />
      </>,
    )
    const outside = document.querySelector<HTMLButtonElement>('.outside')!
    act(() => outside.focus())
    act(() => nav!.push(screen('b', 'B')))
    expect(titleOf(active())).toBe('B')
    expect(document.activeElement).toBe(outside)
    expect(live().textContent).toBe('B')
  })
})

describe('NavigationStack swipe back', () => {
  function mountAtDetails(props: { swipeBack?: boolean } = {}) {
    mount(<NavigationStack initial={start()} {...props} />)
    click('Weiter')
    expect(titleOf(active())).toBe('Details')
  }

  it('the top page follows the finger from the left edge; the page below moves at 1/5 and its dim fades', () => {
    mountAtDetails()
    swipe(10, 150, { release: false })
    // 150 px minus the 10 px slop (the drag starts where the axis locks, so it never jumps).
    const moved = x(top())
    expect(moved).toBeGreaterThan(130)
    expect(moved).toBeLessThanOrEqual(150)
    expect(x(below())).toBeCloseTo(-(WIDTH - moved) / 5, 0) // whole pixels at devicePixelRatio 1
    const dim = below()!.querySelector<HTMLElement>('.ui-touch-stack-dim')!
    expect(Number(dim.style.opacity)).toBeCloseTo(1 - moved / WIDTH, 2)
    expect(root().hasAttribute('data-dragging')).toBe(true)
  })

  it('a slow swipe from the edge past half the width pops', () => {
    mountAtDetails()
    swipe(10, 260, { ms: 1200 })
    expect(titleOf(active())).toBe('Start')
    expect(pages()).toHaveLength(1)
    expect(live().textContent).toBe('Start')
    expect(document.activeElement).toBe(active().querySelector('h1'))
  })

  it('a short, slow swipe cancels and the page returns', () => {
    mountAtDetails()
    swipe(10, 90)
    expect(titleOf(active())).toBe('Details')
    expect(pages()).toHaveLength(2)
    expect(x(top())).toBeNaN() // back at rest: no inline transform left
    expect(root().hasAttribute('data-dragging')).toBe(false)
  })

  it('a short but fast flick towards the right pops (release velocity decides)', () => {
    mountAtDetails()
    swipe(10, 90, { ms: 48 })
    expect(titleOf(active())).toBe('Start')
  })

  it('a swipe past half that is flicked back to the left cancels', () => {
    mountAtDetails()
    swipe(10, 330, { release: false }) // ends 316 px out at t = 1400
    at('pointermove', 1000 + 26 * 16, 240)
    at('pointermove', 1000 + 27 * 16, 230) // still past half (≈207 px), but moving left fast
    at('pointerup', 1000 + 27 * 16 + 4, 230)
    expect(titleOf(active())).toBe('Details')
  })

  it('ignores swipes that do not start at the left edge', () => {
    mountAtDetails()
    swipe(100, 260)
    expect(x(top())).toBeNaN()
    expect(titleOf(active())).toBe('Details')
  })

  it('ignores vertical drags from the edge (scrolling wins)', () => {
    mountAtDetails()
    swipe(10, 4, { dy: 240 })
    expect(x(top())).toBeNaN()
    expect(titleOf(active())).toBe('Details')
  })

  it('cannot swipe on the first screen (depth 1)', () => {
    mount(<NavigationStack initial={start()} />)
    swipe(10, 260)
    expect(pages()).toHaveLength(1)
    expect(x(top())).toBeNaN()
    expect(titleOf(active())).toBe('Start')
  })

  it('swipeBack={false} turns the gesture off', () => {
    mountAtDetails({ swipeBack: false })
    swipe(10, 260)
    expect(titleOf(active())).toBe('Details')
  })

  it('a cancelled swipe that ends on a button does not click it', () => {
    mountAtDetails()
    const back = button('Zurück')
    swipe(10, 90, { target: back })
    act(() => back.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })))
    expect(titleOf(active())).toBe('Details')
    // A later keyboard activation (detail 0) still works.
    act(() => back.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })))
    expect(titleOf(active())).toBe('Start')
  })

  it('the next press ends the click suppression, even on a control that stops the press from bubbling', () => {
    const guarded: StackScreen = {
      id: 'guarded',
      title: 'Geschützt',
      render: (nav) => (
        <div>
          <h1>Geschützt</h1>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={nav.pop}>
            Zurück
          </button>
        </div>
      ),
    }
    mount(<NavigationStack initial={screen('start', 'Start', () => guarded)} />)
    click('Weiter')
    swipe(10, 90) // cancelled; on touch no click follows a drag, so nothing consumes the suppression
    const back = button('Zurück')
    at('pointerdown', 2000, 200, 300, back)
    at('pointerup', 2080, 200, 300, back)
    act(() => back.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })))
    expect(titleOf(active())).toBe('Start')
  })

  it('the click suppression after a swipe expires', () => {
    vi.useFakeTimers({ toFake: ['performance'] })
    mountAtDetails()
    swipe(10, 90) // cancelled, no click follows
    act(() => vi.advanceTimersByTime(1500))
    // A click that no press preceded (e.g. from assistive technology) is not swallowed any more.
    act(() => button('Zurück').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 })))
    expect(titleOf(active())).toBe('Start')
  })

  it('a finger that is still undecided when the screen changes does not grab the next screen', () => {
    vi.useFakeTimers()
    mountAtDetails()
    act(() => vi.advanceTimersByTime(220))
    at('pointerdown', 1000, 10, 300, active().querySelector('h1')!)
    click('Zurück') // e.g. the keyboard or another finger pops while this finger rests at the edge
    for (let i = 1; i <= 12; i += 1) at('pointermove', 1000 + i * 16, 10 + i * 20, 300, root())
    at('pointerup', 1000 + 13 * 16, 250, 300, root())
    act(() => vi.advanceTimersByTime(220))
    expect(pages().map(titleOf)).toEqual(['Start'])
    expect(x(top())).toBeNaN()
    expect(root().hasAttribute('data-moving')).toBe(false)
  })

  it('ignores presses that reach it through a portal rendered by a screen (an overlay elsewhere)', () => {
    const withOverlay: StackScreen = {
      id: 'overlay',
      title: 'Mit Overlay',
      render: () => (
        <div>
          <h1>Mit Overlay</h1>
          {createPortal(<div className="test-overlay">Overlay</div>, document.body)}
        </div>
      ),
    }
    mount(<NavigationStack initial={screen('start', 'Start', () => withOverlay)} />)
    click('Weiter')
    swipe(10, 260, { ms: 1200, target: document.querySelector('.test-overlay')! })
    expect(titleOf(active())).toBe('Mit Overlay')
    expect(x(top())).toBeNaN()
  })

  it('a second finger neither moves nor ends the swipe', () => {
    mountAtDetails()
    swipe(10, 150, { release: false })
    const moved = x(top())
    const second = { pointerId: 2, isPrimary: false }
    at('pointerdown', 1500, 20, 500, root(), second)
    at('pointermove', 1516, 300, 500, root(), second)
    at('pointerup', 1532, 300, 500, root(), second)
    expect(x(top())).toBe(moved)
    expect(root().hasAttribute('data-dragging')).toBe(true)
    at('pointerup', 1600, 160, 300, root())
    expect(titleOf(active())).toBe('Details') // released short and slow: cancels
  })

  it('losing the pointer capture cancels the swipe; a capture hand-off from a child does not', () => {
    mountAtDetails()
    swipe(10, 150, { release: false })
    const moved = x(top())
    // Touch capture moves from the pressed element to the stack: that child loses it (bubbles up).
    fire(active().querySelector('h1')!, pointer('lostpointercapture', { clientX: 160, clientY: 300, isPrimary: true }))
    expect(x(top())).toBe(moved)
    fire(root(), pointer('lostpointercapture', { clientX: 160, clientY: 300, isPrimary: true }))
    expect(x(top())).toBeNaN()
    expect(root().hasAttribute('data-dragging')).toBe(false)
    expect(titleOf(active())).toBe('Details')
    // The gesture is free again.
    swipe(10, 260, { ms: 1200 })
    expect(titleOf(active())).toBe('Start')
  })

  it('a new press after a drag whose release never arrived starts over', () => {
    mountAtDetails()
    swipe(10, 150, { release: false }) // pointer 1 is dragging; its pointerup gets lost
    at('pointerdown', 3000, 10, 300, root(), { pointerId: 7 })
    expect(x(top())).toBeNaN() // the stale drag springs back (reduced motion: at once)
    for (let i = 1; i <= 60; i += 1) at('pointermove', 3000 + i * 16, 10 + i * 5, 300, root(), { pointerId: 7 })
    at('pointerup', 3000 + 61 * 16, 310, 300, root(), { pointerId: 7 })
    expect(titleOf(active())).toBe('Start')
  })
})

describe('NavigationStack spring (full motion)', () => {
  beforeEach(() => {
    mockReducedMotion(false)
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] })
  })
  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

  it('the first screen appears without any motion', () => {
    mount(<NavigationStack initial={start()} />)
    expect(top().style.transform).toBe('')
    expect(root().hasAttribute('data-moving')).toBe(false)
    advance(64)
    expect(top().style.transform).toBe('')
    expect(root().hasAttribute('data-moving')).toBe(false)
  })

  it('a flick hands its speed to the spring (commit)', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(2000)
    // 160 px in 96 ms (≈1700 px/s): released ≈133 px out — short of half, the flick decides.
    swipe(10, 160, { ms: 96 })
    expect(titleOf(active())).toBe('Start')
    const released = x(top())
    advance(32)
    // From rest the smooth spring would cover ≤ 16 px of the remaining 257 px in 32 ms;
    // carrying the finger's speed it keeps going at well over 1 px/ms.
    expect(x(top()) - released).toBeGreaterThan(21)
    advance(2000)
    expect(pages()).toHaveLength(1)
    expect(root().hasAttribute('data-moving')).toBe(false)
  })

  it('a flick back hands its speed to the spring (cancel)', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(2000)
    swipe(10, 240, { ms: 240, release: false }) // slowly past half …
    at('pointermove', 1256, 200)
    at('pointermove', 1272, 150)
    at('pointermove', 1288, 100) // … then flicked back fast
    at('pointerup', 1292, 100)
    expect(titleOf(active())).toBe('Details')
    const released = x(top())
    advance(32)
    // From rest the page would come back ≤ 5 px in 32 ms; with the finger's speed much more.
    expect(released - x(top())).toBeGreaterThan(10)
    advance(2000)
    expect(top().style.transform).toBe('')
    expect(root().hasAttribute('data-moving')).toBe(false)
  })

  it('push: the new page starts off-screen right and the old one at 0, then both travel on one spring', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    expect(x(top())).toBe(WIDTH)
    expect(x(below())).toBe(0)
    expect(Number(top().querySelector<HTMLElement>('.ui-touch-stack-shadow')!.style.opacity)).toBe(0)
    advance(120)
    const moved = x(top())
    expect(moved).toBeGreaterThan(0)
    expect(moved).toBeLessThan(WIDTH)
    expect(x(below())).toBeCloseTo(-(WIDTH - moved) / 5, 0)
    advance(2000)
    // At rest the CSS positions take over (percentages survive resizes).
    expect(top().style.transform).toBe('')
    expect(root().hasAttribute('data-moving')).toBe(false)
  })

  it('pop slides the top page out to the right and then unmounts it', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(2000)
    click('Zurück')
    expect(titleOf(top())).toBe('Details') // still visible while it leaves
    expect(titleOf(active())).toBe('Start')
    advance(120)
    expect(x(top())).toBeGreaterThan(0)
    advance(2000)
    expect(pages().map(titleOf)).toEqual(['Start'])
  })

  it('a pop during a running push reverses from where the page is (no jump)', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(100)
    const before = x(top())
    act(() => button('Zurück', top()).click())
    expect(Math.abs(x(top()) - before)).toBeLessThan(20) // continues from where it is
    // Its momentum carries it on briefly, then the spring takes it back out to the right.
    advance(300)
    expect(x(top())).toBeGreaterThan(before)
    advance(2000)
    expect(pages().map(titleOf)).toEqual(['Start'])
  })

  it('a push during a running pop reverses smoothly towards the new page', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(2000)
    click('Zurück')
    advance(100)
    const before = x(top())
    expect(before).toBeGreaterThan(0)
    click('Weiter') // on the revealed Start page
    expect(titleOf(active())).toBe('Details')
    expect(Math.abs(x(top()) - before)).toBeLessThan(20) // the new page takes over the slot where it is
    advance(300)
    expect(x(top())).toBeLessThan(before)
    advance(2000)
    expect(top().style.transform).toBe('')
    expect(pages().map(titleOf)).toEqual(['Start', 'Details'])
  })

  it('a released swipe springs to the decision with the finger velocity', () => {
    mount(<NavigationStack initial={start()} />)
    click('Weiter')
    advance(2000)
    swipe(10, 260)
    // Committed: the page keeps travelling right, then unmounts.
    expect(titleOf(active())).toBe('Start')
    const released = x(top())
    advance(32)
    expect(x(top())).toBeGreaterThan(released)
    advance(2000)
    expect(pages()).toHaveLength(1)
  })
})
