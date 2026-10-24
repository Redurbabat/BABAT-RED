import { act } from 'react'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { TabBar, type TabBarItem } from './TabBar'
import { fire, key, pointer, render } from '../test/render'

/** Force prefers-reduced-motion: with it, springs land synchronously (no rAF timing in most tests). */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

// happy-dom has no layout: the track starts at x = 20 and every tab is `tabWidth` wide.
const BAR_LEFT = 20
let tabWidth = 100
const rect = (left: number, width: number) =>
  ({ left, width, top: 700, height: 50, right: left + width, bottom: 750, x: left, y: 700, toJSON() {} }) as DOMRect

const originalRect = Object.getOwnPropertyDescriptor(Element.prototype, 'getBoundingClientRect')
beforeAll(() => {
  Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
    configurable: true,
    value(this: Element) {
      if (this.classList.contains('ui-touch-tabbar-track')) {
        return rect(BAR_LEFT, this.querySelectorAll('.ui-touch-tabbar-tab').length * tabWidth)
      }
      if (this.classList.contains('ui-touch-tabbar-tab')) {
        const tabs = Array.from(this.parentElement!.querySelectorAll('.ui-touch-tabbar-tab'))
        return rect(BAR_LEFT + tabs.indexOf(this) * tabWidth, tabWidth)
      }
      return rect(0, 0)
    },
  })
})
afterAll(() => {
  if (originalRect) Object.defineProperty(Element.prototype, 'getBoundingClientRect', originalRect)
})

let cleanup: (() => void) | undefined
beforeEach(() => {
  tabWidth = 100
  mockReducedMotion(true)
})
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
  vi.useRealTimers()
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const items: TabBarItem[] = [
  { value: 'home', label: 'Start', icon: 'sun' },
  { value: 'chats', label: 'Chats', icon: 'bell', badge: 3 },
  { value: 'music', label: 'Musik', icon: 'note' },
  { value: 'search', label: 'Suche', icon: 'search' },
]

const nav = () => document.querySelector<HTMLElement>('nav')!
const tabs = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.ui-touch-tabbar-tab'))
const tab = (i: number) => tabs()[i]
const current = () => tabs().findIndex((b) => b.getAttribute('aria-current') === 'page')
const material = () => document.querySelector<HTMLElement>('.ui-touch-tabbar-material')!
const materialX = () => Number(/translateX\((-?[\d.]+)px\)/.exec(material().style.transform)?.[1])
const stretch = () => Number(/scaleX\((-?[\d.]+)\)/.exec(material().style.transform)?.[1])

/** Pointer event with a realistic timestamp (React replaces a 0 timestamp with Date.now()). */
function at(type: string, t: number, x: number, y = 725, pointerId = 1) {
  const event = pointer(type, { clientX: x, clientY: y, pointerId })
  Object.defineProperty(event, 'timeStamp', { value: t })
  return event
}

/** Press at `from`, move to `to` in 16 ms steps, rest, release — slow, so the position decides. */
function drag(target: HTMLElement, from: number, to: number, steps = 12) {
  let t = 1000
  fire(target, at('pointerdown', t, from))
  for (let i = 1; i <= steps; i += 1) {
    t += 16
    fire(target, at('pointermove', t, from + ((to - from) * i) / steps))
  }
  fire(target, at('pointerup', t + 150, to))
}

/** Clicks and focus inside act(), so React state is flushed before the assertions. */
const click = (el: HTMLElement) => act(() => el.click())
const focus = (el: HTMLElement) => act(() => el.focus())

const fakeFrames = () => vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })

describe('TabBar — semantics', () => {
  it('is a labelled nav of buttons; the active one has aria-current="page"', () => {
    mount(<TabBar items={items} label="Hauptbereiche" defaultValue="chats" />)
    expect(nav().getAttribute('aria-label')).toBe('Hauptbereiche')
    expect(tabs()).toHaveLength(4)
    for (const button of tabs()) expect(button.type).toBe('button')
    expect(tabs().map((b) => b.querySelector('.ui-touch-tabbar-label')!.textContent)).toEqual(['Start', 'Chats', 'Musik', 'Suche'])
    expect(current()).toBe(1)
    expect(tabs().filter((b) => b.hasAttribute('aria-current'))).toHaveLength(1)
  })

  it('supports descriptive spoken names without changing compact visible labels', () => {
    mount(<TabBar items={[{ value: 'more', label: 'Mehr', ariaLabel: 'Mehr — alle Apps', icon: 'more' }]} label="Hauptnavigation" />)
    expect(tab(0).getAttribute('aria-label')).toBe('Mehr — alle Apps')
    expect(tab(0).querySelector('.ui-touch-tabbar-label')?.textContent).toBe('Mehr')
  })

  it('defaults to the first item and maps variant to a modifier class', () => {
    const view = mount(<TabBar items={items} label="Bereiche" />)
    expect(current()).toBe(0)
    expect(nav().className).toContain('ui-touch-tabbar--bar')
    view.rerender(<TabBar items={items} label="Bereiche" variant="floating" />)
    expect(nav().className).toContain('ui-touch-tabbar--floating')
  })

  it('uncontrolled: a tap selects and reports the value; re-tapping the active tab does not', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    click(tab(2))
    expect(onChange).toHaveBeenCalledWith('music')
    expect(current()).toBe(2)
    click(tab(2))
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('controlled: the value prop decides what is active', () => {
    const onChange = vi.fn()
    const view = mount(<TabBar items={items} label="Bereiche" value="home" onChange={onChange} />)
    click(tab(3))
    expect(onChange).toHaveBeenCalledWith('search')
    expect(current()).toBe(0)
    view.rerender(<TabBar items={items} label="Bereiche" value="search" onChange={onChange} />)
    expect(current()).toBe(3)
  })

  it('a disabled item cannot be chosen', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items.map((it, i) => (i === 2 ? { ...it, disabled: true } : it))} label="Bereiche" onChange={onChange} />)
    expect(tab(2).disabled).toBe(true)
    click(tab(2))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('shows a badge with visually hidden text ("3 neue"); 0 shows nothing', () => {
    mount(
      <TabBar
        items={[items[0], items[1], { ...items[2], badge: 0 }, { ...items[3], badge: 'Neu', badgeLabel: 'neue Suche' }]}
        label="Bereiche"
      />,
    )
    const chats = tab(1)
    const visible = chats.querySelector('.ui-touch-badge')!
    expect(visible.textContent).toBe('3')
    expect(visible.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(chats.querySelector('.ui-touch-visually-hidden')!.textContent).toContain('3 neue')
    expect(tab(2).querySelector('.ui-touch-badge')).toBeNull()
    expect(tab(2).querySelector('.ui-touch-visually-hidden')).toBeNull()
    expect(tab(3).querySelector('.ui-touch-badge')!.textContent).toBe('Neu')
    expect(tab(3).querySelector('.ui-touch-visually-hidden')!.textContent).toContain('neue Suche')
  })

  it('press feedback: data-pressed while the finger is down', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    fire(tab(1), at('pointerdown', 1000, 170))
    expect(tab(1).hasAttribute('data-pressed')).toBe(true)
    fire(tab(1), at('pointerup', 1080, 170))
    expect(tab(1).hasAttribute('data-pressed')).toBe(false)
  })
})

describe('TabBar — keyboard', () => {
  it('has one tab stop (the active tab); arrows move focus without activating, wrapping', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" defaultValue="chats" onChange={onChange} />)
    expect(tabs().map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1])
    focus(tab(1))
    fire(tab(1), key('keydown', 'ArrowRight'))
    expect(document.activeElement).toBe(tab(2))
    expect(tabs().map((b) => b.tabIndex)).toEqual([-1, -1, 0, -1])
    fire(tab(2), key('keydown', 'ArrowRight'))
    fire(tab(3), key('keydown', 'ArrowRight'))
    expect(document.activeElement).toBe(tab(0))
    fire(tab(0), key('keydown', 'ArrowLeft'))
    expect(document.activeElement).toBe(tab(3))
    expect(onChange).not.toHaveBeenCalled()
    expect(current()).toBe(1)
  })

  it('Home / End jump to the ends and disabled items are skipped', () => {
    mount(<TabBar items={items.map((it, i) => (i === 3 ? { ...it, disabled: true } : it))} label="Bereiche" />)
    focus(tab(0))
    fire(tab(0), key('keydown', 'End'))
    expect(document.activeElement).toBe(tab(2))
    fire(tab(2), key('keydown', 'ArrowRight'))
    expect(document.activeElement).toBe(tab(0))
    fire(tab(0), key('keydown', 'ArrowLeft'))
    expect(document.activeElement).toBe(tab(2))
    fire(tab(2), key('keydown', 'Home'))
    expect(document.activeElement).toBe(tab(0))
  })
})

describe('TabBar — the material', () => {
  it('sits behind the active tab, sized to it, unstretched', () => {
    mount(<TabBar items={items} label="Bereiche" defaultValue="music" />)
    expect(material().getAttribute('aria-hidden')).toBe('true')
    expect(material().style.width).toBe('100px')
    expect(materialX()).toBe(200)
    expect(stretch()).toBe(1)
  })

  it('reduced motion: jumps to the new tab at once, never stretches', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    click(tab(3))
    expect(materialX()).toBe(300)
    expect(stretch()).toBe(1)
  })

  it('travels on a spring and stretches while moving, then rests unstretched', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" />)
    click(tab(2))
    expect(materialX()).toBe(0) // nothing moves before the first frame
    vi.advanceTimersByTime(48)
    expect(materialX()).toBeGreaterThan(0)
    expect(materialX()).toBeLessThan(200)
    expect(stretch()).toBeGreaterThan(1.05)
    vi.advanceTimersByTime(2000)
    expect(materialX()).toBe(200)
    expect(stretch()).toBe(1)
  })

  it('an interruption keeps the velocity: it first carries on before turning back', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" />)
    click(tab(3))
    vi.advanceTimersByTime(96)
    const before = materialX()
    expect(before).toBeGreaterThan(0)
    expect(before).toBeLessThan(300)
    click(tab(0)) // back to the start while it is flying right
    vi.advanceTimersByTime(16)
    expect(materialX()).toBeGreaterThan(before)
    vi.advanceTimersByTime(3000)
    expect(materialX()).toBe(0)
  })

  it('hides when the value matches no item', () => {
    mount(<TabBar items={items} label="Bereiche" value="nirgends" />)
    expect(current()).toBe(-1)
    expect(material().hasAttribute('data-hidden')).toBe(true)
  })

  it('re-measures when the bar is resized', () => {
    // Only elements that were really observed get notified.
    const observed: Array<{ target: Element; notify: () => void }> = []
    const original = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
      private readonly callback: () => void
      constructor(callback: () => void) {
        this.callback = callback
      }
      observe(target: Element) {
        observed.push({ target, notify: () => this.callback() })
      }
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver
    try {
      mount(<TabBar items={items} label="Bereiche" defaultValue="music" />)
      expect(materialX()).toBe(200)
      tabWidth = 80
      const track = document.querySelector('.ui-touch-tabbar-track')!
      observed.filter((o) => o.target === track || o.target.contains(track)).forEach((o) => o.notify())
      expect(material().style.width).toBe('80px')
      expect(materialX()).toBe(160)
    } finally {
      globalThis.ResizeObserver = original
    }
  })
})

describe('TabBar — dragging the material', () => {
  it('follows the finger 1:1 once past the slop, and marks the bar as dragging', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82)) // past the 10 px touch slop: the drag starts here
    expect(nav().hasAttribute('data-dragging')).toBe(true)
    fire(tab(0), at('pointermove', 1032, 182))
    expect(materialX()).toBe(100)
    expect(tab(1).hasAttribute('data-previewed')).toBe(true)
  })

  it('snaps to the nearest tab on release, selects it and swallows the click that follows', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    drag(tab(0), 70, 250)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('music')
    expect(current()).toBe(2)
    expect(materialX()).toBe(200)
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    click(tab(0)) // the browser's click at the end of the drag
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(current()).toBe(2)
    // …but the next real tap works again.
    fire(tab(0), at('pointerdown', 3000, 70))
    fire(tab(0), at('pointerup', 3060, 70))
    click(tab(0))
    expect(onChange).toHaveBeenLastCalledWith('home')
  })

  it('a wobble below the slop is still a tap', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(1), at('pointerdown', 1000, 170))
    fire(tab(1), at('pointermove', 1016, 176))
    fire(tab(1), at('pointerup', 1040, 176))
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    click(tab(1))
    expect(onChange).toHaveBeenCalledWith('chats')
  })

  it('rubber-bands past the first tab', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0), at('pointermove', 1032, -218)) // 300 px past the first centre
    expect(materialX()).toBeLessThan(0)
    expect(materialX()).toBeGreaterThan(-100)
  })

  it('momentum: a short fast flick lands on the next tab', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1008, 82))
    fire(tab(0), at('pointermove', 1016, 97))
    fire(tab(0), at('pointermove', 1024, 112)) // centre only 30 px along: position alone would stay on tab 0
    fire(tab(0), at('pointerup', 1026, 112))
    expect(onChange).toHaveBeenCalledWith('chats')
    expect(materialX()).toBe(100)
  })

  it('a drag that starts on another tab pulls the material under the finger', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(3), at('pointerdown', 1000, 330))
    fire(tab(3), at('pointermove', 1016, 318))
    fire(tab(3), at('pointermove', 1032, 300))
    expect(materialX()).toBe(230) // centre under the finger (280 local) minus half the width
    fire(tab(3), at('pointermove', 1048, 290))
    fire(tab(3), at('pointerup', 1200, 290))
    expect(onChange).toHaveBeenCalledWith('music')
  })

  it('full motion: the pull towards the finger is a spring, not a jump', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" />)
    fire(tab(3), at('pointerdown', 1000, 330))
    fire(tab(3), at('pointermove', 1016, 318))
    expect(materialX()).toBe(0)
    vi.advanceTimersByTime(48)
    expect(materialX()).toBeGreaterThan(0)
    expect(materialX()).toBeLessThan(248)
    vi.advanceTimersByTime(2000)
    expect(materialX()).toBe(248)
  })

  it('ignores vertical drags', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70, 725))
    fire(tab(0), at('pointermove', 1016, 73, 745))
    fire(tab(0), at('pointermove', 1032, 200, 600))
    fire(tab(0), at('pointerup', 1200, 200, 600))
    expect(materialX()).toBe(0)
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('pointercancel puts the material back without choosing', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0), at('pointermove', 1032, 250))
    fire(tab(0), at('pointercancel', 1048, 250))
    expect(materialX()).toBe(0)
    expect(onChange).not.toHaveBeenCalled()
    expect(nav().hasAttribute('data-dragging')).toBe(false)
  })

  it('Escape cancels a drag in progress', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0), at('pointermove', 1032, 250))
    fire(document.body, key('keydown', 'Escape'))
    expect(materialX()).toBe(0)
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    fire(tab(0), at('pointermove', 1048, 300))
    fire(tab(0), at('pointerup', 1200, 300))
    expect(materialX()).toBe(0)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('announces the tab chosen by a drag', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    drag(tab(0), 70, 250)
    expect(nav().querySelector('[aria-live="polite"]')!.textContent).toContain('Musik')
  })

  it('never snaps onto a disabled tab', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items.map((it, i) => (i === 2 ? { ...it, disabled: true } : it))} label="Bereiche" onChange={onChange} />)
    drag(tab(0), 70, 245) // released nearest to the disabled "Musik": the nearest enabled tab wins
    expect(onChange).not.toHaveBeenCalledWith('music')
    expect(onChange).toHaveBeenCalledWith('chats')
    expect(current()).toBe(1)
    expect(materialX()).toBe(100)
  })

  it('controlled and rejected: the material returns to the controlled tab', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" value="home" onChange={onChange} />)
    drag(tab(0), 70, 250)
    expect(onChange).toHaveBeenCalledWith('music')
    expect(current()).toBe(0)
    expect(materialX()).toBe(0)
    // Again: nothing else changes this time (same announcement), it must still come back.
    drag(tab(0), 70, 250)
    expect(onChange).toHaveBeenCalledTimes(2)
    expect(materialX()).toBe(0)
  })
})

describe('TabBar — robustness', () => {
  const live = () => nav().querySelector('[aria-live="polite"]')!.textContent

  it('full motion: the first paint lands on the active tab without travelling', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" defaultValue="music" />)
    expect(materialX()).toBe(200)
    expect(stretch()).toBe(1)
    vi.advanceTimersByTime(500)
    expect(materialX()).toBe(200)
  })

  it('held still after a fast move, the stretch relaxes back to 1 where the finger is', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1008, 82))
    fire(tab(0), at('pointermove', 1016, 112))
    fire(tab(0), at('pointermove', 1024, 142))
    expect(materialX()).toBe(60)
    expect(stretch()).toBeGreaterThan(1.05)
    vi.advanceTimersByTime(400) // the finger rests, still pressed
    expect(stretch()).toBe(1)
    expect(materialX()).toBe(60)
    expect(nav().hasAttribute('data-dragging')).toBe(true)
  })

  it('a press whose release got lost neither blocks nor skews the next drag', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70)) // lifted outside the bar: no pointerup reaches it
    fire(tab(3), at('pointerdown', 2000, 330))
    fire(tab(3), at('pointermove', 2016, 318))
    fire(tab(3), at('pointermove', 2032, 300))
    expect(materialX()).toBe(230) // pulled under the new finger, not moved relative to the old press
    fire(tab(3), at('pointerup', 2200, 300))
    expect(onChange).toHaveBeenCalledWith('music')
  })

  it('a second finger does not steal a drag in progress', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0), at('pointermove', 1032, 150))
    fire(tab(3), at('pointerdown', 1040, 330, 725, 2))
    fire(tab(3), at('pointermove', 1056, 360, 725, 2))
    fire(tab(0), at('pointermove', 1064, 182))
    expect(materialX()).toBe(100)
    fire(tab(3), at('pointerup', 1070, 360, 725, 2))
    expect(nav().hasAttribute('data-dragging')).toBe(true)
    fire(tab(0), at('pointerup', 1250, 182))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('chats')
  })

  it('losing the pointer capture ends the drag like a cancel', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0), at('pointermove', 1032, 250))
    fire(document.querySelector('.ui-touch-tabbar-track')!, at('lostpointercapture', 1040, 250))
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    expect(materialX()).toBe(0)
    fire(tab(0), at('pointerup', 1200, 250))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('a touch drag survives the hand-over of the implicit capture from the tab to the bar', () => {
    // Touch input captures the pointer to the pressed element (here the tab). When the bar takes the capture,
    // the browser fires lostpointercapture at the tab, and that event bubbles up to the bar: not our loss.
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    fire(tab(0), at('pointerdown', 1000, 70))
    fire(tab(0), at('pointermove', 1016, 82))
    fire(tab(0).querySelector('.ui-touch-tabbar-icon')!, at('lostpointercapture', 1017, 82))
    fire(tab(0), at('pointermove', 1032, 182))
    expect(nav().hasAttribute('data-dragging')).toBe(true)
    expect(materialX()).toBe(100)
    fire(tab(0), at('pointermove', 1048, 250))
    fire(tab(0), at('pointerup', 1200, 250))
    expect(onChange).toHaveBeenCalledWith('music')
  })

  it('a mouse that moves with no button held ends a press whose release got lost (it never drags on hover)', () => {
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    const mouse = (type: string, t: number, x: number, buttons: number) => {
      const event = pointer(type, { clientX: x, clientY: 725, pointerType: 'mouse', buttons })
      Object.defineProperty(event, 'timeStamp', { value: t })
      return event
    }
    fire(tab(0), mouse('pointerdown', 1000, 70, 1)) // released outside the window: no pointerup arrives
    fire(tab(0), mouse('pointermove', 2000, 90, 0)) // back over the bar, no button held
    fire(tab(0), mouse('pointermove', 2016, 250, 0))
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    expect(materialX()).toBe(0)
    // A drag that lost its release the same way lets go of the material as well.
    fire(tab(0), mouse('pointerdown', 3000, 70, 1))
    fire(tab(0), mouse('pointermove', 3016, 90, 1))
    fire(tab(0), mouse('pointermove', 3032, 170, 1))
    expect(nav().hasAttribute('data-dragging')).toBe(true)
    fire(tab(0), mouse('pointermove', 4000, 260, 0))
    expect(nav().hasAttribute('data-dragging')).toBe(false)
    expect(materialX()).toBe(0)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('the material is promoted for motion only while it moves (no will-change at rest)', () => {
    mockReducedMotion(false)
    fakeFrames()
    mount(<TabBar items={items} label="Bereiche" />)
    expect(material().hasAttribute('data-moving')).toBe(false)
    click(tab(2))
    vi.advanceTimersByTime(48)
    expect(material().hasAttribute('data-moving')).toBe(true)
    vi.advanceTimersByTime(2000)
    expect(materialX()).toBe(200)
    expect(material().hasAttribute('data-moving')).toBe(false)
  })

  it('the swallowed click expires: a later click without a press (assistive technology) selects', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const onChange = vi.fn()
    mount(<TabBar items={items} label="Bereiche" onChange={onChange} />)
    drag(tab(0), 70, 250) // a touch drag: the browser sends no click afterwards
    expect(onChange).toHaveBeenLastCalledWith('music')
    vi.advanceTimersByTime(1000)
    click(tab(0)) // e.g. VoiceOver or Switch Control: a click with no pointerdown before it
    expect(onChange).toHaveBeenLastCalledWith('home')
    expect(current()).toBe(0)
  })

  it('controlled and rejected: the drag choice is not announced until the parent accepts it', () => {
    const onChange = vi.fn()
    const view = mount(<TabBar items={items} label="Bereiche" value="home" onChange={onChange} />)
    drag(tab(0), 70, 250)
    expect(onChange).toHaveBeenCalledWith('music')
    expect(live()).toBe('')
    view.rerender(<TabBar items={items} label="Bereiche" value="music" onChange={onChange} />)
    expect(live()).toBe('Musik ausgewählt')
  })

  it('a tap after a drag is not announced as a drag choice', () => {
    mount(<TabBar items={items} label="Bereiche" />)
    drag(tab(0), 70, 250)
    expect(live()).toBe('Musik ausgewählt')
    fire(tab(0), at('pointerdown', 3000, 70))
    fire(tab(0), at('pointerup', 3060, 70))
    click(tab(0))
    fire(tab(2), at('pointerdown', 4000, 270))
    fire(tab(2), at('pointerup', 4060, 270))
    click(tab(2))
    expect(current()).toBe(2)
    expect(live()).toBe('')
  })

  it('measures in layout pixels when an ancestor is scaled (e.g. pushed back behind a sheet)', () => {
    tabWidth = 50 // on screen the bar is drawn at half size…
    const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('ui-touch-tabbar-track') ? 400 : 0 // …but laid out 400 px wide
      },
    })
    try {
      const onChange = vi.fn()
      mount(<TabBar items={items} label="Bereiche" defaultValue="music" onChange={onChange} />)
      expect(material().style.width).toBe('100px')
      expect(materialX()).toBe(200)
      fire(tab(2), at('pointerdown', 1000, 145)) // on the material: screen centre of "Musik"
      fire(tab(2), at('pointermove', 1016, 157))
      fire(tab(2), at('pointermove', 1032, 207)) // 50 screen px = one tab
      expect(materialX()).toBe(300)
      fire(tab(2), at('pointerup', 1200, 207))
      expect(onChange).toHaveBeenCalledWith('search')
    } finally {
      if (descriptor) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', descriptor)
      else delete (HTMLElement.prototype as { offsetWidth?: number }).offsetWidth
    }
  })

  it('Escape during a drag does not reach outer Escape handlers (e.g. a sheet around the bar)', () => {
    const outer = vi.fn()
    document.addEventListener('keydown', outer)
    try {
      mount(<TabBar items={items} label="Bereiche" />)
      fire(document.body, key('keydown', 'Escape'))
      expect(outer).toHaveBeenCalledTimes(1) // no drag: Escape passes through
      fire(tab(0), at('pointerdown', 1000, 70))
      fire(tab(0), at('pointermove', 1016, 82))
      fire(document.body, key('keydown', 'Escape'))
      expect(nav().hasAttribute('data-dragging')).toBe(false)
      expect(outer).toHaveBeenCalledTimes(1)
    } finally {
      document.removeEventListener('keydown', outer)
    }
  })
})
