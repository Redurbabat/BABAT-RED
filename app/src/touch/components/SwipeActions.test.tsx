import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { SwipeActions } from './SwipeActions'
import { fire, pointer, render } from '../test/render'

// happy-dom has no layout: give the row 360 px and each action group 140 px.
const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return this.classList.contains('ui-touch-swipe-actions') ? 140 : 360
    },
  })
})
afterAll(() => {
  if (original) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', original)
})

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

const content = (i = 0) => document.querySelectorAll<HTMLElement>('.ui-touch-swipe-content')[i]
const offset = (i = 0) => Number(/translateX\((-?[\d.]+)px\)/.exec(content(i).style.transform)?.[1])

/** Pointer event with a controlled timestamp (velocity depends on time). */
function at(type: string, t: number, x: number, y: number) {
  const event = pointer(type, { clientX: x, clientY: y })
  Object.defineProperty(event, 'timeStamp', { value: t })
  return event
}

/** Drags by (dx, dy) in 16 ms steps over `ms` — slow by default, so position (not speed) decides. */
function drag(el: HTMLElement, dx: number, dy = 0, ms = 400) {
  const steps = Math.max(2, Math.round(ms / 16))
  const t0 = 1000 // React falls back to Date.now() for a 0 timestamp
  fire(el, at('pointerdown', t0, 200, 20))
  for (let i = 1; i <= steps; i += 1) {
    fire(el, at('pointermove', t0 + i * 16, 200 + (dx * i) / steps, 20 + (dy * i) / steps))
  }
  fire(el, at('pointerup', t0 + steps * 16 + 8, 200 + dx, 20 + dy))
}

const actions = (onDelete = vi.fn(), onFlag = vi.fn()) => [
  { label: 'Löschen', icon: 'trash' as const, tone: 'danger' as const, onSelect: onDelete },
  { label: 'Markieren', icon: 'flag' as const, onSelect: onFlag },
]

describe('SwipeActions', () => {
  it('renders the actions as real, labelled buttons', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    expect(Array.from(document.querySelectorAll('button')).map((b) => b.textContent)).toEqual(['Löschen', 'Markieren'])
  })

  it('a swipe past half the actions opens the row', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    drag(content(), -100)
    expect(document.querySelector('.ui-touch-swipe')!.getAttribute('data-open')).toBe('trailing')
    expect(offset()).toBe(-140)
  })

  it('a quick flick opens even when short', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    drag(content(), -50, 0, 60)
    expect(offset()).toBe(-140)
  })

  it('a short slow swipe snaps back closed', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    drag(content(), -40)
    expect(offset()).toBe(0)
  })

  it('a vertical drag is left to scrolling', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    drag(content(), -30, 120)
    expect(offset()).toBe(0)
    expect(document.querySelector('.ui-touch-swipe')!.hasAttribute('data-open')).toBe(false)
  })

  it('cannot open towards a side without actions', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    fire(content(), at('pointerdown', 1000, 200, 20))
    fire(content(), at('pointermove', 1016, 215, 20))
    fire(content(), at('pointermove', 1032, 320, 20))
    expect(offset()).toBe(0) // not even while the finger is down
  })

  it('pops the actions in one after another as they are uncovered', () => {
    mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    fire(content(), at('pointerdown', 1000, 200, 20))
    fire(content(), at('pointermove', 1016, 188, 20)) // passes the slop
    fire(content(), at('pointermove', 1032, 118, 20)) // 70 px = the outer action's share
    const reveal = Array.from(document.querySelectorAll<HTMLElement>('.ui-touch-swipe-action')).map((b) =>
      Number(b.style.getPropertyValue('--ui-touch-swipe-reveal')),
    )
    expect(reveal).toEqual([1, 0])
  })

  it('a full swipe runs the outermost action', () => {
    const onDelete = vi.fn()
    mount(
      <SwipeActions trailing={actions(onDelete)} fullSwipe>
        <div>Zeile</div>
      </SwipeActions>,
    )
    drag(content(), -260)
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(offset()).toBe(0)
  })

  it('puts the row first and its actions after it (DOM, reading and Tab order)', () => {
    mount(
      <SwipeActions leading={[{ label: 'Gelesen', onSelect: () => {} }]} trailing={actions()}>
        <button type="button">Zeile</button>
      </SwipeActions>,
    )
    const root = document.querySelector('.ui-touch-swipe')!
    expect(root.firstElementChild).toBe(content())
    const order = Array.from(root.querySelectorAll('button')).map((b) => b.textContent)
    expect(order).toEqual(['Zeile', 'Gelesen', 'Löschen', 'Markieren'])
    for (const group of root.querySelectorAll('.ui-touch-swipe-actions')) {
      expect(content().compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('names every action after its row when given a context; the visible label stays short', () => {
    mount(
      <SwipeActions trailing={actions()} leading={[{ label: 'Gelesen', onSelect: () => {} }]} context="Nachtfahrt">
        <div>Nachtfahrt</div>
      </SwipeActions>,
    )
    const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('.ui-touch-swipe-action'))
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual(['Gelesen: Nachtfahrt', 'Löschen: Nachtfahrt', 'Markieren: Nachtfahrt'])
    expect(buttons.map((b) => b.textContent)).toEqual(['Gelesen', 'Löschen', 'Markieren'])
  })

  it('without a context (or an empty one) the button text alone is the name', () => {
    const { rerender } = mount(
      <SwipeActions trailing={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    const labelled = () => document.querySelectorAll('.ui-touch-swipe-action[aria-label]').length
    expect(labelled()).toBe(0)
    rerender(
      <SwipeActions trailing={actions()} context="">
        <div>Zeile</div>
      </SwipeActions>,
    )
    expect(labelled()).toBe(0)
  })

  it('focusing an action (keyboard) slides the row open so it is visible', () => {
    mount(
      <SwipeActions leading={actions()}>
        <div>Zeile</div>
      </SwipeActions>,
    )
    fire(document.querySelector('button')!, new FocusEvent('focusin', { bubbles: true }))
    expect(offset()).toBe(140)
  })

  it('a tap on an open row closes it instead of activating the row', () => {
    const onRowClick = vi.fn()
    mount(
      <SwipeActions trailing={actions()}>
        <button onClick={onRowClick}>Zeile</button>
      </SwipeActions>,
    )
    drag(content(), -100)
    fire(content().querySelector('button')!, new MouseEvent('click', { bubbles: true })) // click that ends the swipe
    fire(content().querySelector('button')!, new MouseEvent('click', { bubbles: true })) // a real tap
    expect(onRowClick).not.toHaveBeenCalled()
    expect(offset()).toBe(0)
  })

  it('opening one row closes the other', () => {
    mount(
      <>
        <SwipeActions trailing={actions()}>
          <div>Eins</div>
        </SwipeActions>
        <SwipeActions trailing={actions()}>
          <div>Zwei</div>
        </SwipeActions>
      </>,
    )
    drag(content(0), -100)
    drag(content(1), -100)
    expect(offset(0)).toBe(0)
    expect(offset(1)).toBe(-140)
  })
})

describe('SwipeActions — interrupted gestures', () => {
  /** A long swipe left that would delete on release, left hanging (no pointerup). */
  function longSwipe(el: HTMLElement) {
    fire(el, at('pointerdown', 1000, 300, 20))
    for (let i = 1; i <= 20; i += 1) fire(el, at('pointermove', 1000 + i * 16, 300 - i * 14, 20))
  }

  it('a cancelled swipe (pointercancel) never runs an action — even a full swipe — and returns', () => {
    const onDelete = vi.fn()
    mount(
      <SwipeActions trailing={actions(onDelete)} fullSwipe>
        <p>Zeile</p>
      </SwipeActions>,
    )
    longSwipe(content())
    expect(offset()).toBeLessThan(-216) // past the 60 % full-swipe line
    fire(content(), at('pointercancel', 1400, 20, 20))
    expect(onDelete).not.toHaveBeenCalled()
    expect(offset()).toBe(0)
  })

  it('losing the pointer capture cancels too — but not the capture hand-off bubbling up from a child', () => {
    const onDelete = vi.fn()
    mount(
      <SwipeActions trailing={actions(onDelete)} fullSwipe>
        <p className="inner">Zeile</p>
      </SwipeActions>,
    )
    longSwipe(content())
    fire(document.querySelector('.inner')!, at('lostpointercapture', 1350, 20, 20))
    expect(content().hasAttribute('data-dragging')).toBe(true) // still dragging
    fire(content(), at('lostpointercapture', 1360, 20, 20))
    expect(content().hasAttribute('data-dragging')).toBe(false)
    expect(offset()).toBe(0)
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('a second finger cannot take over or end the swipe', () => {
    const onDelete = vi.fn()
    mount(
      <SwipeActions trailing={actions(onDelete)} fullSwipe>
        <p>Zeile</p>
      </SwipeActions>,
    )
    longSwipe(content())
    const second = (type: string, t: number, x: number) => {
      const event = pointer(type, { clientX: x, clientY: 20, pointerId: 7 })
      Object.defineProperty(event, 'timeStamp', { value: t })
      return event
    }
    const before = offset()
    fire(content(), second('pointerdown', 1340, 100))
    fire(content(), second('pointermove', 1350, 350))
    expect(offset()).toBe(before)
    fire(content(), second('pointerup', 1360, 350))
    expect(content().hasAttribute('data-dragging')).toBe(true)
    fire(content(), at('pointerup', 1400, 20, 20))
    expect(onDelete).toHaveBeenCalledTimes(1)
  })

  it('the same pointer pressing again after a missed release starts a fresh gesture', () => {
    const onDelete = vi.fn()
    mount(
      <SwipeActions trailing={actions(onDelete)} fullSwipe>
        <p>Zeile</p>
      </SwipeActions>,
    )
    longSwipe(content())
    // The release never arrived; the next press of the same pointer is a new, short tap.
    fire(content(), at('pointerdown', 2000, 100, 20))
    fire(content(), at('pointerup', 2050, 100, 20))
    expect(onDelete).not.toHaveBeenCalled()
  })
})
