import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PlayPauseButton, SymbolSwap } from './SymbolSwap'
import { fire, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  vi.useRealTimers()
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const glyphs = (root: Element) => [...root.querySelectorAll('.ui-touch-symbol-glyph')]
const symbols = (root: Element) => glyphs(root).map((g) => g.getAttribute('data-symbol'))
const leaving = (root: Element) => [...root.querySelectorAll('.ui-touch-symbol-glyph--out')]
const entering = (root: Element) => root.querySelector('.ui-touch-symbol-glyph--in')
const animationEnd = () => new Event('animationend', { bubbles: true })

describe('SymbolSwap', () => {
  it('renders the glyph at rest on first render (no entrance animation)', () => {
    const { container } = mount(<SymbolSwap symbol="play" size={28} />)
    const all = glyphs(container)
    expect(all).toHaveLength(1)
    expect(all[0].getAttribute('data-symbol')).toBe('play')
    expect(all[0].getAttribute('width')).toBe('28')
    expect(all[0].getAttribute('aria-hidden')).toBe('true')
    expect(entering(container)).toBe(null)
    expect(leaving(container)).toEqual([])
  })

  it('keeps the old glyph while it rotates out and layers the new one in the same box', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    expect(symbols(container)).toEqual(['play', 'pause'])
    expect(leaving(container).map((g) => g.getAttribute('data-symbol'))).toEqual(['play'])
    expect(entering(container)!.getAttribute('data-symbol')).toBe('pause')
    // Both layers share one parent box.
    expect(new Set(glyphs(container).map((g) => g.parentElement)).size).toBe(1)
  })

  it('drops the old glyph once its exit animation ends', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    fire(leaving(container)[0], animationEnd())
    expect(symbols(container)).toEqual(['pause'])
    expect(leaving(container)).toEqual([])
  })

  it('ignores the entering glyph’s animationend (only the leaving glyph’s own end counts)', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    fire(container.querySelector('[data-symbol="pause"]')!, animationEnd())
    expect(symbols(container)).toEqual(['play', 'pause'])
  })

  it('does not swap when only `filled` or `size` change', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="heart" />)
    rerender(<SymbolSwap symbol="heart" filled size={32} />)
    const all = glyphs(container)
    expect(all).toHaveLength(1)
    expect(all[0].hasAttribute('data-filled')).toBe(true)
    expect(all[0].getAttribute('width')).toBe('32')
    expect(entering(container)).toBe(null)
  })

  it('handles quick successive changes: every leaving glyph finishes on its own', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    const firstEntering = entering(container)
    rerender(<SymbolSwap symbol="play" />)
    expect(symbols(container)).toEqual(['play', 'pause', 'play'])
    expect(leaving(container).map((g) => g.getAttribute('data-symbol'))).toEqual(['play', 'pause'])
    // The new entrance is a fresh element, so its animation restarts.
    expect(entering(container)).not.toBe(firstEntering)
    expect(entering(container)!.getAttribute('data-symbol')).toBe('play')

    fire(leaving(container)[0], animationEnd())
    expect(symbols(container)).toEqual(['pause', 'play'])
    fire(leaving(container)[0], animationEnd())
    expect(symbols(container)).toEqual(['play'])
  })

  it('a leaving glyph keeps the fill it had when symbol and fill change together', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="heart" />)
    // Fill first (no swap), then swap to an outline glyph in one go.
    rerender(<SymbolSwap symbol="heart" filled />)
    rerender(<SymbolSwap symbol="star" filled={false} />)
    expect(leaving(container)[0].getAttribute('data-symbol')).toBe('heart')
    expect(leaving(container)[0].hasAttribute('data-filled')).toBe(true)
    expect(entering(container)!.hasAttribute('data-filled')).toBe(false)
  })

  it('drops the entrance class once the entrance ends, so re-showing the glyph (display:none → shown) does not replay it', () => {
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    const incoming = entering(container)!
    fire(leaving(container)[0], animationEnd())
    expect(incoming.classList.contains('ui-touch-symbol-glyph--in')).toBe(true)
    fire(incoming, animationEnd())
    expect(symbols(container)).toEqual(['pause'])
    expect(incoming.isConnected).toBe(true)
    expect(entering(container)).toBe(null)
    // The next change animates again.
    rerender(<SymbolSwap symbol="play" />)
    expect(entering(container)!.getAttribute('data-symbol')).toBe('play')
  })

  it('still removes a leaving glyph when animationend never arrives (animations disabled by the user)', () => {
    vi.useFakeTimers()
    const { container, rerender } = mount(<SymbolSwap symbol="play" />)
    rerender(<SymbolSwap symbol="pause" />)
    act(() => vi.advanceTimersByTime(300))
    expect(symbols(container)).toEqual(['play', 'pause'])
    act(() => vi.advanceTimersByTime(2000))
    expect(symbols(container)).toEqual(['pause'])
  })
})

describe('PlayPauseButton', () => {
  const button = (root: Element) => root.querySelector('button')!

  it('starts paused: a round kit button named "Abspielen" that shows the play glyph', () => {
    const { container } = mount(<PlayPauseButton />)
    const btn = button(container)
    expect(btn.type).toBe('button')
    expect(btn.getAttribute('aria-label')).toBe('Abspielen')
    expect(btn.hasAttribute('aria-pressed')).toBe(false)
    expect(btn.className).toContain('ui-touch-button--circle')
    expect(symbols(btn)).toEqual(['play'])
  })

  it('toggles when uncontrolled: label and glyph swap, the new state is reported', () => {
    const onPlayingChange = vi.fn()
    const { container } = mount(<PlayPauseButton onPlayingChange={onPlayingChange} />)
    const btn = button(container)
    act(() => btn.click())
    expect(btn.getAttribute('aria-label')).toBe('Pausieren')
    expect(entering(btn)!.getAttribute('data-symbol')).toBe('pause')
    expect(leaving(btn).map((g) => g.getAttribute('data-symbol'))).toEqual(['play'])
    expect(onPlayingChange).toHaveBeenCalledTimes(1)
    expect(onPlayingChange.mock.calls[0][0]).toBe(true)
    act(() => btn.click())
    expect(btn.getAttribute('aria-label')).toBe('Abspielen')
    expect(onPlayingChange.mock.calls[1][0]).toBe(false)
  })

  it('when controlled, reports the wish but shows the `playing` prop', () => {
    const onPlayingChange = vi.fn()
    const { container, rerender } = mount(<PlayPauseButton playing={false} onPlayingChange={onPlayingChange} />)
    const btn = button(container)
    act(() => btn.click())
    expect(onPlayingChange.mock.calls[0][0]).toBe(true)
    expect(btn.getAttribute('aria-label')).toBe('Abspielen')
    expect(symbols(btn)).toEqual(['play'])
    rerender(<PlayPauseButton playing onPlayingChange={onPlayingChange} />)
    expect(btn.getAttribute('aria-label')).toBe('Pausieren')
    expect(entering(btn)!.getAttribute('data-symbol')).toBe('pause')
  })

  it('accepts custom labels and a default state', () => {
    const { container } = mount(<PlayPauseButton defaultPlaying playLabel="Play" pauseLabel="Pause" />)
    expect(button(container).getAttribute('aria-label')).toBe('Pause')
    expect(symbols(button(container))).toEqual(['pause'])
  })

  it('skips the toggle when onClick calls preventDefault()', () => {
    const onPlayingChange = vi.fn()
    const { container } = mount(
      <PlayPauseButton onClick={(event) => event.preventDefault()} onPlayingChange={onPlayingChange} />,
    )
    act(() => button(container).click())
    expect(button(container).getAttribute('aria-label')).toBe('Abspielen')
    expect(onPlayingChange).not.toHaveBeenCalled()
  })

  it('has the press spring of the kit button', () => {
    const { container } = mount(<PlayPauseButton />)
    const btn = button(container)
    fire(btn, pointer('pointerdown'))
    expect(btn.hasAttribute('data-pressed')).toBe(true)
    fire(btn, pointer('pointerup'))
    expect(btn.hasAttribute('data-pressed')).toBe(false)
  })
})
