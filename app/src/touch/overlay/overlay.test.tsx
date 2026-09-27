import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef } from 'react'
import { fire, key, render } from '../test/render'
import { useModal, type ModalOptions } from './useModal'
import { lockScroll } from './scrollLock'
import { setInertOutside } from './inert'
import { tabbables } from './focus'

let cleanups: Array<() => void> = []
afterEach(() => {
  cleanups.forEach((c) => c())
  cleanups = []
  document.body.innerHTML = ''
  document.documentElement.removeAttribute('style')
})

function Modal({ open, onClose, label, children, ...rest }: Partial<ModalOptions> & { open: boolean; onClose: () => void; label: string; children?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useModal({ open, onClose, containerRef: ref, ...rest })
  if (!open) return null
  return (
    <div ref={ref} role="dialog" aria-label={label} tabIndex={-1} data-testid={label}>
      {children}
    </div>
  )
}

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanups.push(view.unmount)
  return view
}

describe('useModal', () => {
  it('moves focus into the dialog on open and back to the trigger on close', () => {
    const trigger = document.createElement('button')
    document.body.appendChild(trigger)
    trigger.focus()
    const onClose = vi.fn()
    const view = mount(
      <Modal open onClose={onClose} label="A">
        <button>Erster</button>
        <button>Zweiter</button>
      </Modal>,
    )
    expect(document.activeElement?.textContent).toBe('Erster')
    view.rerender(<Modal open={false} onClose={onClose} label="A" />)
    expect(document.activeElement).toBe(trigger)
  })

  it('focuses the dialog itself when it has nothing focusable', () => {
    mount(<Modal open onClose={() => {}} label="Leer" />)
    expect((document.activeElement as HTMLElement).dataset.testid).toBe('Leer')
  })

  it('keeps Tab and Shift+Tab inside the dialog', () => {
    mount(
      <Modal open onClose={() => {}} label="B">
        <button>Eins</button>
        <button>Zwei</button>
      </Modal>,
    )
    const [one, two] = Array.from(document.querySelectorAll('button'))
    two.focus()
    fire(two, key('keydown', 'Tab'))
    expect(document.activeElement).toBe(one)
    fire(one, key('keydown', 'Tab', { shiftKey: true }))
    expect(document.activeElement).toBe(two)
  })

  it('Escape closes only the top-most of nested modals', () => {
    const closeOuter = vi.fn()
    const closeInner = vi.fn()
    mount(
      <>
        <Modal open onClose={closeOuter} label="Aussen">
          <button>a</button>
        </Modal>
        <Modal open onClose={closeInner} label="Innen">
          <button>b</button>
        </Modal>
      </>,
    )
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(closeInner).toHaveBeenCalledTimes(1)
    expect(closeOuter).not.toHaveBeenCalled()
  })

  it('can opt out of Escape (e.g. a blocking dialog)', () => {
    const onClose = vi.fn()
    mount(
      <Modal open onClose={onClose} label="C" closeOnEscape={false}>
        <button>x</button>
      </Modal>,
    )
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('makes everything outside inert while open and restores it afterwards', () => {
    const outside = document.createElement('main')
    document.body.appendChild(outside)
    const view = mount(<Modal open onClose={() => {}} label="D" />)
    expect(outside.inert).toBe(true)
    const dialog = document.querySelector('[role="dialog"]') as HTMLElement
    expect(dialog.closest('[inert]')).toBeNull()
    view.rerender(<Modal open={false} onClose={() => {}} label="D" />)
    expect(outside.inert).toBe(false)
  })
})

describe('setInertOutside', () => {
  it('reference-counts, so nested overlays restore in the right order', () => {
    const a = document.createElement('div')
    const layer1 = document.createElement('div')
    const layer2 = document.createElement('div')
    document.body.append(a, layer1, layer2)
    const release1 = setInertOutside(layer1)
    const release2 = setInertOutside(layer2)
    expect(a.inert).toBe(true)
    expect(layer1.inert).toBe(true) // the lower overlay is blocked by the upper one
    expect(layer2.inert).toBe(false) // the top layer is usable even though layer 1 had blocked it
    release2()
    expect(layer1.inert).toBe(false)
    expect(a.inert).toBe(true)
    release1()
    expect(a.inert).toBe(false)
  })

  it('never un-inerts an element that was inert before', () => {
    const pre = document.createElement('div')
    pre.inert = true
    const layer = document.createElement('div')
    document.body.append(pre, layer)
    setInertOutside(layer)()
    expect(pre.inert).toBe(true)
  })
})

describe('lockScroll', () => {
  it('locks page scrolling while any lock is held (reference-counted)', () => {
    const release1 = lockScroll()
    const release2 = lockScroll()
    expect(document.documentElement.style.overflow).toBe('hidden')
    release1()
    expect(document.documentElement.style.overflow).toBe('hidden')
    release2()
    expect(document.documentElement.style.overflow).toBe('')
  })
})

describe('tabbables', () => {
  it('finds focusable elements in DOM order and skips disabled / hidden / tabindex=-1', () => {
    const root = document.createElement('div')
    root.innerHTML = `
      <button>1</button>
      <button disabled>x</button>
      <a href="#">2</a>
      <a>no href</a>
      <input type="hidden">
      <input>
      <div tabindex="-1">x</div>
      <div tabindex="0">3</div>
      <button hidden>x</button>
    `
    document.body.appendChild(root)
    expect(tabbables(root).map((el) => el.tagName + (el.textContent ?? ''))).toEqual(['BUTTON1', 'A2', 'INPUT', 'DIV3'])
  })
})
