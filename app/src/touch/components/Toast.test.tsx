import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act } from 'react'
import { ToastProvider, shouldDismissToast, useToast, type ToastOptions } from './Toast'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  vi.useRealTimers()
  document.body.innerHTML = ''
})

let api: ReturnType<typeof useToast>
function Grab() {
  api = useToast()
  return null
}

function mount() {
  const view = render(
    <ToastProvider>
      <Grab />
    </ToastProvider>,
  )
  cleanup = view.unmount
  return view
}

const show = (options: ToastOptions) => act(() => void api.show(options))
const toasts = () => Array.from(document.querySelectorAll<HTMLElement>('.ui-touch-toast'))
const open = () => toasts().filter((t) => t.dataset.state === 'open')

describe('shouldDismissToast', () => {
  it('dismisses on a long enough or fast enough upward swipe only', () => {
    expect(shouldDismissToast(-40, 0)).toBe(true)
    expect(shouldDismissToast(-10, -500)).toBe(true)
    expect(shouldDismissToast(-10, -100)).toBe(false)
    expect(shouldDismissToast(30, 800)).toBe(false)
  })
})

describe('ToastProvider', () => {
  it('announces toasts in a labelled polite live region', () => {
    mount()
    show({ title: 'Gespeichert', message: 'Alle Änderungen sind sicher.' })
    const region = document.querySelector('.ui-touch-toast-region')!
    expect(region.getAttribute('aria-live')).toBe('polite')
    expect(region.getAttribute('aria-label')).toBe('Benachrichtigungen')
    expect(region.textContent).toContain('Gespeichert')
  })

  it('leaves on its own after its duration', () => {
    mount()
    show({ title: 'Kurz', duration: 3000 })
    act(() => void vi.advanceTimersByTime(2900))
    expect(open()).toHaveLength(1)
    act(() => void vi.advanceTimersByTime(200))
    expect(open()).toHaveLength(0)
    act(() => void vi.advanceTimersByTime(400))
    expect(toasts()).toHaveLength(0) // removed after the exit animation's safety timer
  })

  it('pauses while hovered with a mouse and resumes with the remaining time', () => {
    mount()
    show({ title: 'Hover', duration: 3000 })
    act(() => void vi.advanceTimersByTime(1000))
    // React derives onPointerEnter / onPointerLeave from pointerover / pointerout.
    fire(toasts()[0], new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', relatedTarget: document.body }))
    act(() => void vi.advanceTimersByTime(10000))
    expect(open()).toHaveLength(1)
    fire(toasts()[0], new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse', relatedTarget: document.body }))
    act(() => void vi.advanceTimersByTime(1900))
    expect(open()).toHaveLength(1)
    act(() => void vi.advanceTimersByTime(200))
    expect(open()).toHaveLength(0)
  })

  it('stacks newest first and keeps at most three visible', () => {
    mount()
    for (const title of ['A', 'B', 'C', 'D']) show({ title, duration: 0 })
    expect(toasts().map((t) => t.textContent?.slice(0, 1))).toEqual(['D', 'C', 'B', 'A'])
    expect(toasts().filter((t) => !t.hidden)).toHaveLength(3)
    expect(toasts()[1].style.getPropertyValue('--ui-touch-toast-depth')).toBe('1')
  })

  it('Escape dismisses the newest toast', () => {
    mount()
    show({ title: 'Alt', duration: 0 })
    show({ title: 'Neu', duration: 0 })
    fire(document.body, key('keydown', 'Escape'))
    expect(open().map((t) => t.textContent?.slice(0, 3))).toEqual(['Alt'])
  })

  it('the action runs and dismisses; the close button has a label', () => {
    mount()
    const onSelect = vi.fn()
    show({ title: 'Gelöscht', action: { label: 'Widerrufen', onSelect }, duration: 0 })
    const close = document.querySelector('.ui-touch-toast-close')!
    expect(close.getAttribute('aria-label')).toBe('Schliessen')
    fire(document.querySelector('.ui-touch-toast-action')!, new MouseEvent('click', { bubbles: true }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(open()).toHaveLength(0)
  })

  it('an upward swipe dismisses; a small drag springs back', () => {
    mount()
    show({ title: 'Wisch', duration: 0 })
    const t = toasts()[0]
    fire(t, pointer('pointerdown', { clientY: 100 }))
    fire(t, pointer('pointermove', { clientY: 90 }))
    fire(t, pointer('pointerup', { clientY: 90 }))
    expect(open()).toHaveLength(1)
    fire(t, pointer('pointerdown', { clientY: 100 }))
    fire(t, pointer('pointermove', { clientY: 60 }))
    fire(t, pointer('pointerup', { clientY: 60 }))
    expect(open()).toHaveLength(0)
  })
})
