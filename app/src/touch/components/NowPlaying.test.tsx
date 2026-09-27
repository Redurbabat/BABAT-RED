import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { NowPlaying, shouldCollapsePlayer, type NowPlayingProps } from './NowPlaying'
import { correctedRadius, flipDelta, flipTransform, type Box } from '../motion/flip'
import { rubberband } from '../gesture/rubberband'
import { fire, key, pointer, render } from '../test/render'

/** Force prefers-reduced-motion so springs land at once (no rAF timing in most tests). */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

/** getBoundingClientRect per selector (happy-dom has no layout). */
function mockRects(rects: Array<[string, Box]>) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const hit = rects.find(([selector]) => this.matches(selector))
    const b = hit?.[1] ?? { left: 0, top: 0, width: 0, height: 0 }
    return {
      ...b,
      x: b.left,
      y: b.top,
      right: b.left + b.width,
      bottom: b.top + b.height,
      toJSON: () => b,
    } as DOMRect
  })
}

const track = { title: 'Nachtfahrt', artist: 'Lumen', artwork: 'linear-gradient(135deg, #5345e0, #22d3ee)' }

let cleanup: (() => void) | undefined
beforeEach(() => {
  mockReducedMotion(true)
  Object.defineProperty(window, 'innerHeight', { value: 800, configurable: true })
  Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true })
})
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

function mount(props: Partial<NowPlayingProps> = {}) {
  const all: NowPlayingProps = { track, playing: false, onPlayingChange: () => {}, ...props }
  const view = render(<NowPlaying {...all} />)
  cleanup = view.unmount
  return {
    ...view,
    rerender: (next: Partial<NowPlayingProps>) => view.rerender(<NowPlaying {...all} {...next} />),
  }
}

const openButton = () => document.querySelector<HTMLButtonElement>('.ui-touch-nowplaying-open')!
const mini = () => document.querySelector<HTMLElement>('.ui-touch-nowplaying-mini')!
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')
const layer = () => document.querySelector<HTMLElement>('.ui-touch-nowplaying-layer')!
const body = () => document.querySelector<HTMLElement>('.ui-touch-nowplaying-body')!
const byLabel = (root: ParentNode, label: string) => root.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
const translateY = (el: HTMLElement) => Number(/translate3d\(0(?:px)?,\s*(-?[\d.e-]+)px/.exec(el.style.transform)?.[1] ?? 0)

/** Pointer event with a realistic timestamp (React replaces 0 with Date.now()). */
function point(target: Element, type: string, x: number, y: number, t: number, pointerId = 1) {
  const event = pointer(type, { clientX: x, clientY: y, pointerId })
  Object.defineProperty(event, 'timeStamp', { value: t })
  fire(target, event)
}

/** Drags from (x, y0) to (x, y1) in 20 px steps every `stepMs`; releases `holdMs` after the last move. */
function dragVertically(target: Element, y0: number, y1: number, { stepMs = 40, holdMs = 200, release = true } = {}) {
  let t = 1000
  point(target, 'pointerdown', 100, y0, t)
  const dir = Math.sign(y1 - y0)
  // First move passes the 10 px touch slop: the drag starts there.
  let y = y0 + dir * 12
  t += 16
  point(target, 'pointermove', 100, y, t)
  const start = y
  while ((y1 - y) * dir > 0) {
    y = Math.abs(y1 - y) < 20 ? y1 : y + dir * 20
    t += stepMs
    point(target, 'pointermove', 100, y, t)
  }
  if (release) point(target, 'pointerup', 100, y, t + holdMs)
  return { start, end: y }
}

describe('NowPlaying — mini player', () => {
  it('is a bar whose expand control is a real button, separate from play and next', () => {
    mount()
    const open = openButton()
    expect(open.tagName).toBe('BUTTON')
    expect(open.getAttribute('aria-label')).toBe('Player öffnen: Nachtfahrt, Lumen')
    expect(open.getAttribute('aria-expanded')).toBe('false')
    expect(open.getAttribute('aria-haspopup')).toBe('dialog')
    // No interactive element nested inside the expand button.
    expect(open.querySelector('button, a, input')).toBeNull()
    expect(byLabel(mini(), 'Abspielen')).not.toBeNull()
    expect(byLabel(mini(), 'Weiter')).not.toBeNull()
    expect(mini().textContent).toContain('Nachtfahrt')
    expect(mini().textContent).toContain('Lumen')
    expect(dialog()).toBeNull()
  })

  it('play / pause: the label says what a press does and reports the new state', () => {
    const onPlayingChange = vi.fn()
    const view = mount({ onPlayingChange })
    byLabel(mini(), 'Abspielen')!.click()
    expect(onPlayingChange).toHaveBeenCalledWith(true)
    view.rerender({ playing: true })
    expect(byLabel(mini(), 'Abspielen')).toBeNull()
    byLabel(mini(), 'Pausieren')!.click()
    expect(onPlayingChange).toHaveBeenLastCalledWith(false)
  })

  it('next calls onNext; without a handler it is disabled', () => {
    const onNext = vi.fn()
    const view = mount({ onNext })
    byLabel(mini(), 'Weiter')!.click()
    expect(onNext).toHaveBeenCalledTimes(1)
    view.rerender({ onNext: undefined })
    expect(byLabel(mini(), 'Weiter')!.disabled).toBe(true)
  })

  it('takes custom labels', () => {
    mount({ labels: { expand: 'Open player', play: 'Play' } })
    expect(openButton().getAttribute('aria-label')).toBe('Open player: Nachtfahrt, Lumen')
    expect(byLabel(mini(), 'Play')).not.toBeNull()
  })

  it('announces a new track in a polite live region', () => {
    const view = mount()
    const live = mini().querySelector('[aria-live="polite"]')!
    expect(live.textContent).toBe('')
    view.rerender({ track: { title: 'Morgenlicht', artist: 'Kora' } })
    expect(live.textContent).toBe('Jetzt läuft: Morgenlicht, Kora')
  })
})

describe('NowPlaying — expand / collapse', () => {
  it('tapping the bar expands (uncontrolled) into a labelled modal dialog', () => {
    const onExpandedChange = vi.fn()
    mount({ onExpandedChange })
    act(() => openButton().click())
    expect(onExpandedChange).toHaveBeenCalledWith(true)
    const d = dialog()!
    expect(d).not.toBeNull()
    expect(d.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(d.getAttribute('aria-labelledby')!)?.textContent).toBe('Nachtfahrt')
    expect(document.getElementById(d.getAttribute('aria-labelledby')!)?.tagName).toBe('H2')
    expect(document.getElementById(d.getAttribute('aria-describedby')!)?.textContent).toBe('Lumen')
    expect(d.closest('.ui-touch-portal')).not.toBeNull()
    expect(openButton().getAttribute('aria-expanded')).toBe('true')
  })

  it('makes the page behind inert and moves focus into the player', () => {
    mount({ defaultExpanded: true })
    expect(openButton().closest('[inert]')).not.toBeNull()
    expect(dialog()!.contains(document.activeElement)).toBe(true)
  })

  it('controlled: reports the wish and follows the prop', () => {
    const onExpandedChange = vi.fn()
    const view = mount({ expanded: false, onExpandedChange })
    act(() => openButton().click())
    expect(onExpandedChange).toHaveBeenCalledWith(true)
    expect(dialog()).toBeNull()
    view.rerender({ expanded: true, onExpandedChange })
    expect(dialog()).not.toBeNull()
  })

  it('Escape collapses, the player leaves after its fade and focus returns to the bar', () => {
    vi.useFakeTimers()
    const onExpandedChange = vi.fn()
    mount({ onExpandedChange })
    openButton().focus()
    act(() => openButton().click())
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onExpandedChange).toHaveBeenLastCalledWith(false)
    expect(layer().dataset.phase).toBe('collapsing')
    expect(openButton().getAttribute('aria-expanded')).toBe('false')
    act(() => vi.advanceTimersByTime(400))
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(openButton())
  })

  it('the grabber is a close button', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const grabber = byLabel(dialog()!, 'Player schliessen')!
    expect(grabber.className).toContain('ui-touch-nowplaying-grabber')
    act(() => grabber.click())
    expect(onExpandedChange).toHaveBeenCalledWith(false)
  })

  it('full player: transport buttons, play / pause label switch and the cover shrinking while paused', () => {
    const onPlayingChange = vi.fn()
    const onNext = vi.fn()
    const onPrevious = vi.fn()
    const view = mount({ defaultExpanded: true, onPlayingChange, onNext, onPrevious })
    const d = dialog()!
    const cover = d.querySelector<HTMLElement>('.ui-touch-nowplaying-art .ui-touch-cover')!
    expect(cover.hasAttribute('data-playing')).toBe(false) // paused → the Cover rests at 82 %
    byLabel(d, 'Abspielen')!.click()
    expect(onPlayingChange).toHaveBeenCalledWith(true)
    view.rerender({ defaultExpanded: true, onPlayingChange, onNext, onPrevious, playing: true })
    expect(byLabel(d, 'Pausieren')).not.toBeNull()
    expect(cover.hasAttribute('data-playing')).toBe(true)
    byLabel(d, 'Zurück')!.click()
    byLabel(d, 'Weiter')!.click()
    expect(onPrevious).toHaveBeenCalledTimes(1)
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(d.querySelector('[role="progressbar"]')).not.toBeNull()
  })

  it('reduced motion: a cross-fade, the artwork does not travel', () => {
    mount()
    act(() => openButton().click())
    expect(layer().hasAttribute('data-fade')).toBe(true)
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!.style.transform).toBe('')
  })

  it('reduced motion: a player that is open from the start does not fade in', () => {
    mount({ defaultExpanded: true })
    expect(layer().dataset.phase).toBe('open')
    expect(layer().hasAttribute('data-fade')).toBe(false)
  })

  it('focus returns to the mini player even when the tap did not focus it (Safari, iOS)', () => {
    vi.useFakeTimers()
    mount()
    expect(document.activeElement).toBe(document.body)
    act(() => openButton().click())
    expect(dialog()!.contains(document.activeElement)).toBe(true)
    fire(document.activeElement!, key('keydown', 'Escape'))
    act(() => vi.advanceTimersByTime(400))
    expect(dialog()).toBeNull()
    expect(document.activeElement).toBe(openButton())
  })

  it('a track change is announced once, in the view the listener is in', () => {
    vi.useFakeTimers()
    const view = mount({ defaultExpanded: true })
    const miniLive = mini().querySelector('[aria-live="polite"]')!
    view.rerender({ defaultExpanded: true, track: { title: 'Morgenlicht', artist: 'Kora' } })
    expect(dialog()!.querySelector('[aria-live="polite"]')!.textContent).toBe('Jetzt läuft: Morgenlicht, Kora')
    expect(miniLive.textContent).toBe('')
    // Closing must not repeat the old news from the bar's live region.
    fire(document.activeElement!, key('keydown', 'Escape'))
    act(() => vi.advanceTimersByTime(400))
    expect(dialog()).toBeNull()
    expect(miniLive.textContent).toBe('')
    // The next change is announced by the bar.
    view.rerender({ defaultExpanded: true, track: { title: 'Salzwiesen', artist: 'Brandung' } })
    expect(miniLive.textContent).toBe('Jetzt läuft: Salzwiesen, Brandung')
    // Opening does not re-read it from a freshly mounted live region.
    act(() => openButton().click())
    expect(dialog()!.querySelector('[aria-live="polite"]')!.textContent).toBe('')
  })
})

describe('NowPlaying — shared-element path (FLIP)', () => {
  const miniArt: Box = { left: 16, top: 648, width: 48, height: 48 }
  const bar: Box = { left: 8, top: 640, width: 374, height: 64 }
  const panel: Box = { left: 0, top: 10, width: 390, height: 790 }
  const slot: Box = { left: 35, top: 90, width: 320, height: 320 }

  it('on expand the big artwork starts exactly on the mini artwork, the panel at the bar', () => {
    mockReducedMotion(false)
    mockRects([
      ['.ui-touch-nowplaying-mini-art', miniArt],
      ['.ui-touch-nowplaying-mini', bar],
      ['[role="dialog"]', panel],
      ['.ui-touch-nowplaying-art', slot],
      ['.ui-touch-nowplaying-cover', slot],
    ])
    mount({ playing: true })
    act(() => openButton().click())
    const art = document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!
    const cover = art.querySelector<HTMLElement>('.ui-touch-nowplaying-cover')!
    const delta = flipDelta(miniArt, slot)
    expect(layer().dataset.phase).toBe('expanding')
    expect(layer().hasAttribute('data-fade')).toBe(false)
    expect(art.style.transform).toBe(flipTransform(delta))
    // The corner stays a visual 8 px while scaled down.
    expect(cover.style.getPropertyValue('--ui-touch-cover-radius')).toBe(correctedRadius(8, delta.scaleX, delta.scaleY))
    const backdrop = document.querySelector<HTMLElement>('.ui-touch-nowplaying-backdrop')!
    expect(translateY(backdrop)).toBe(bar.top - panel.top)
    expect(backdrop.style.opacity).toBe('0')
    // Only one artwork is visible: the mini one hides while the big one travels.
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-mini-art')!.style.opacity).toBe('0')
  })

  it('paused: the path aims at the shrunken cover, so the landing is seamless', () => {
    mockReducedMotion(false)
    const shrunk: Box = { left: 35 + 320 * 0.09, top: 90 + 320 * 0.09, width: 320 * 0.82, height: 320 * 0.82 }
    mockRects([
      ['.ui-touch-nowplaying-mini-art', miniArt],
      ['.ui-touch-nowplaying-mini', bar],
      ['[role="dialog"]', panel],
      ['.ui-touch-nowplaying-art', slot],
      ['.ui-touch-nowplaying-cover', shrunk],
    ])
    mount({ playing: false })
    act(() => openButton().click())
    const art = document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!
    const cover = art.querySelector<HTMLElement>('.ui-touch-nowplaying-cover')!
    const delta = flipDelta(miniArt, shrunk)
    expect(art.style.transform).toBe(flipTransform(delta))
    expect(cover.style.getPropertyValue('--ui-touch-cover-radius')).toBe(
      correctedRadius(8, delta.scaleX * 0.82, delta.scaleY * 0.82),
    )
  })

  it('mounted open, it shows the full player at once (no path on the first render)', () => {
    mockReducedMotion(false)
    mockRects([
      ['.ui-touch-nowplaying-mini-art', miniArt],
      ['.ui-touch-nowplaying-mini', bar],
      ['[role="dialog"]', panel],
      ['.ui-touch-nowplaying-art', slot],
      ['.ui-touch-nowplaying-cover', slot],
    ])
    mount({ playing: true, defaultExpanded: true })
    expect(layer().dataset.phase).toBe('open')
    expect(layer().hasAttribute('data-fade')).toBe(false)
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!.style.transform).toBe('')
    const backdrop = document.querySelector<HTMLElement>('.ui-touch-nowplaying-backdrop')!
    expect(backdrop.style.opacity).toBe('1')
    expect(backdrop.style.transform).toBe('')
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-transport')!.style.opacity).toBe('1')
  })

  it('grabber, texts and controls ride on the panel, and nothing keeps a layer once open', () => {
    mockReducedMotion(false)
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] })
    mockRects([
      ['.ui-touch-nowplaying-mini-art', miniArt],
      ['.ui-touch-nowplaying-mini', bar],
      ['[role="dialog"]', panel],
      ['.ui-touch-nowplaying-art', slot],
      ['.ui-touch-nowplaying-cover', slot],
    ])
    mount({ playing: true })
    act(() => openButton().click())
    const backdrop = document.querySelector<HTMLElement>('.ui-touch-nowplaying-backdrop')!
    const riders = ['grabber', 'meta', 'position', 'transport'].map(
      (name) => document.querySelector<HTMLElement>(`.ui-touch-nowplaying-${name}`)!,
    )
    let checked = 0
    for (let t = 0; t < 1500; t += 16) {
      act(() => vi.advanceTimersByTime(16))
      const panelY = translateY(backdrop)
      if (panelY < 1) break
      // Wherever the panel is on its way, the grabber sits on its top edge and the texts on it.
      for (const el of riders) expect(translateY(el)).toBeCloseTo(panelY, 3)
      checked += 1
    }
    expect(checked).toBeGreaterThan(5)
    act(() => vi.advanceTimersByTime(1500))
    expect(layer().dataset.phase).toBe('open')
    for (const el of [backdrop, ...riders, document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!]) {
      expect(el.style.transform).toBe('')
      expect(el.style.willChange).toBe('')
    }
  })

  it('runs the path to the full player and back to the (re-measured) mini artwork', () => {
    mockReducedMotion(false)
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] })
    const rects: Array<[string, Box]> = [
      ['.ui-touch-nowplaying-mini-art', miniArt],
      ['.ui-touch-nowplaying-mini', bar],
      ['[role="dialog"]', panel],
      ['.ui-touch-nowplaying-art', slot],
      ['.ui-touch-nowplaying-cover', slot],
    ]
    mockRects(rects)
    const onExpandedChange = vi.fn()
    mount({ playing: true, onExpandedChange })
    act(() => openButton().click())
    const art = document.querySelector<HTMLElement>('.ui-touch-nowplaying-art')!
    act(() => vi.advanceTimersByTime(1500))
    expect(layer().dataset.phase).toBe('open')
    expect(art.style.transform).toBe('')
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-meta')!.style.opacity).toBe('1')

    // The mini bar moved meanwhile (e.g. layout changed): collapse measures again.
    const movedMini: Box = { ...miniArt, top: 500 }
    rects[0] = ['.ui-touch-nowplaying-mini-art', movedMini]
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(layer().dataset.phase).toBe('collapsing')
    act(() => vi.advanceTimersByTime(1500))
    expect(dialog()).toBeNull()
    expect(art.style.transform).toBe(flipTransform(flipDelta(movedMini, slot)))
    expect(document.querySelector<HTMLElement>('.ui-touch-nowplaying-mini-art')!.style.opacity).toBe('')
    expect(onExpandedChange).toHaveBeenLastCalledWith(false)
  })
})

describe('NowPlaying — drag down to collapse', () => {
  const grabTarget = () => dialog()!.querySelector<HTMLElement>('.ui-touch-nowplaying-title')!

  it('follows the finger 1:1 and collapses when released past a quarter of the height', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const { start, end } = dragVertically(grabTarget(), 300, 560, { release: false })
    expect(translateY(body())).toBe(end - start)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(true)
    point(grabTarget(), 'pointerup', 100, end, 5000)
    expect(onExpandedChange).toHaveBeenCalledWith(false)
    expect(layer().dataset.phase).toBe('collapsing')
  })

  it('springs back after a short, slow drag', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    dragVertically(grabTarget(), 300, 420)
    expect(onExpandedChange).not.toHaveBeenCalled()
    expect(translateY(body())).toBe(0)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(false)
  })

  it('a fast flick down collapses even when short', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    dragVertically(grabTarget(), 300, 372, { stepMs: 10, holdMs: 8 }) // 20 px / 10 ms: well over 800 px/s
    expect(onExpandedChange).toHaveBeenCalledWith(false)
  })

  it('rubber-bands upwards and returns', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const { start, end } = dragVertically(grabTarget(), 400, 188, { release: false })
    const moved = start - end
    expect(translateY(body())).toBeCloseTo(-rubberband(moved, 800), 5)
    expect(-translateY(body())).toBeLessThan(moved)
    point(grabTarget(), 'pointerup', 100, end, 5000)
    expect(onExpandedChange).not.toHaveBeenCalled()
    expect(translateY(body())).toBe(0)
  })

  it('does not start on controls, nor for sideways moves', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    dragVertically(byLabel(dialog()!, 'Abspielen')!, 300, 600)
    expect(translateY(body())).toBe(0)
    let t = 1000
    point(grabTarget(), 'pointerdown', 100, 300, t)
    point(grabTarget(), 'pointermove', 140, 305, (t += 16))
    point(grabTarget(), 'pointermove', 160, 600, (t += 16))
    point(grabTarget(), 'pointerup', 160, 600, (t += 200))
    expect(translateY(body())).toBe(0)
    expect(onExpandedChange).not.toHaveBeenCalled()
  })

  it('a drag that starts on the grabber is not also a click on it', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const grabber = dialog()!.querySelector<HTMLButtonElement>('.ui-touch-nowplaying-grabber')!
    dragVertically(grabber, 100, 200)
    act(() => grabber.click())
    expect(onExpandedChange).not.toHaveBeenCalled()
    act(() => grabber.click())
    expect(onExpandedChange).toHaveBeenCalledWith(false)
  })
})

describe('NowPlaying — drag robustness', () => {
  const grabTarget = () => dialog()!.querySelector<HTMLElement>('.ui-touch-nowplaying-title')!

  it('a second finger neither takes the drag over nor leaves the player hanging', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const { end } = dragVertically(grabTarget(), 300, 440, { release: false })
    expect(translateY(body())).toBeGreaterThan(100)
    // Another finger lands and lifts while the first one still holds.
    point(grabTarget(), 'pointerdown', 220, 380, 3000, 2)
    point(grabTarget(), 'pointerup', 220, 380, 3050, 2)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(true)
    // The first finger still drives it, and its release springs back (short, slow drag).
    point(grabTarget(), 'pointermove', 100, end + 10, 3100)
    expect(translateY(body())).toBeGreaterThan(100)
    point(grabTarget(), 'pointerup', 100, end + 10, 3400)
    expect(onExpandedChange).not.toHaveBeenCalled()
    expect(translateY(body())).toBe(0)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(false)
  })

  it('losing the pointer capture cancels the drag: the player springs back', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    dragVertically(grabTarget(), 300, 600, { release: false })
    expect(translateY(body())).toBeGreaterThan(200)
    point(dialog()!, 'lostpointercapture', 100, 600, 3000)
    expect(onExpandedChange).not.toHaveBeenCalled()
    expect(translateY(body())).toBe(0)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(false)
  })

  it('the touch capture handed over from the pressed text to the player does not cancel the drag', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const { end } = dragVertically(grabTarget(), 300, 420, { release: false })
    // Touch pointers start captured by the pressed element; taking the capture fires this on it (it bubbles).
    point(grabTarget(), 'lostpointercapture', 100, end, 2000)
    expect(dialog()!.hasAttribute('data-dragging')).toBe(true)
    point(grabTarget(), 'pointermove', 100, end + 20, 2016)
    expect(translateY(body())).toBe(end + 20 - (300 + 12))
  })

  it('the click guard after a drag expires, so a later tap still works', () => {
    const onExpandedChange = vi.fn()
    mount({ defaultExpanded: true, onExpandedChange })
    const grabber = dialog()!.querySelector<HTMLButtonElement>('.ui-touch-nowplaying-grabber')!
    dragVertically(grabber, 100, 200)
    // No click followed the drag (touch pans do not click); a second later a screen reader activates the grabber.
    const later = performance.now() + 1000
    vi.spyOn(performance, 'now').mockReturnValue(later)
    act(() => grabber.click())
    expect(onExpandedChange).toHaveBeenCalledWith(false)
  })
})

describe('shouldCollapsePlayer', () => {
  it('collapses past 25 % of the height or when flicked down faster than 800 px/s', () => {
    expect(shouldCollapsePlayer({ distance: 210, velocity: 0, height: 800 })).toBe(true)
    expect(shouldCollapsePlayer({ distance: 190, velocity: 0, height: 800 })).toBe(false)
    expect(shouldCollapsePlayer({ distance: 40, velocity: 900, height: 800 })).toBe(true)
    expect(shouldCollapsePlayer({ distance: 40, velocity: 700, height: 800 })).toBe(false)
  })

  it('a flick back up cancels, and upward drags never collapse', () => {
    expect(shouldCollapsePlayer({ distance: 300, velocity: -900, height: 800 })).toBe(false)
    expect(shouldCollapsePlayer({ distance: -50, velocity: 1200, height: 800 })).toBe(false)
  })
})
