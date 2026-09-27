import { act, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'

// Tell React this environment supports act() (no warnings, synchronous flushing).
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

/** Minimal render helper for component tests (no extra test dependency). */
export function render(ui: ReactNode) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => root.render(ui))
  return {
    container,
    rerender(next: ReactNode) {
      act(() => root.render(next))
    },
    unmount() {
      act(() => root.unmount())
      container.remove()
    },
  }
}

/** Dispatches a DOM event inside act(). */
export function fire(target: Element, event: Event) {
  act(() => {
    target.dispatchEvent(event)
  })
}

export function pointer(type: string, init: PointerEventInit = {}) {
  return new PointerEvent(type, { bubbles: true, cancelable: true, button: 0, pointerId: 1, pointerType: 'touch', ...init })
}

export function key(type: 'keydown' | 'keyup', keyName: string, init: KeyboardEventInit = {}) {
  return new KeyboardEvent(type, { bubbles: true, cancelable: true, key: keyName, ...init })
}
