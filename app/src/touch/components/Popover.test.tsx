import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRef, useState } from 'react'
import { ContextMenu, Menu, moveMenuFocus, type MenuItem } from './Popover'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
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

const items: MenuItem[] = [
  { label: 'Kopieren', icon: 'share' },
  { label: 'Archivieren', disabled: true },
  { label: 'Löschen', destructive: true },
]

function MenuHarness({ onSelect, initial = true }: { onSelect?: () => void; initial?: boolean }) {
  const [open, setOpen] = useState(initial)
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={ref} onClick={() => setOpen(true)}>
        Aktionen
      </button>
      <Menu
        open={open}
        onOpenChange={setOpen}
        anchorRef={ref}
        label="Aktionen"
        items={items.map((i) => (i.label === 'Kopieren' ? { ...i, onSelect } : i))}
      />
    </>
  )
}

describe('moveMenuFocus', () => {
  const els = ['a', 'b', 'c'].map((t, i) => {
    const b = document.createElement('button')
    b.textContent = t
    if (i === 1) b.setAttribute('disabled', '')
    return b
  })
  it('skips disabled items and wraps around', () => {
    expect(moveMenuFocus(els, 0, 'ArrowDown')).toBe(2)
    expect(moveMenuFocus(els, 2, 'ArrowDown')).toBe(0)
    expect(moveMenuFocus(els, 0, 'ArrowUp')).toBe(2)
  })
  it('jumps with Home / End', () => {
    expect(moveMenuFocus(els, 2, 'Home')).toBe(0)
    expect(moveMenuFocus(els, 0, 'End')).toBe(2)
  })
})

describe('Menu', () => {
  it('has menu semantics and focuses the first enabled item', () => {
    mount(<MenuHarness />)
    const menu = document.querySelector('[role="menu"]')!
    expect(menu.getAttribute('aria-label')).toBe('Aktionen')
    expect(Array.from(menu.querySelectorAll('[role="menuitem"]')).map((i) => i.textContent)).toEqual([
      'Kopieren',
      'Archivieren',
      'Löschen',
    ])
    expect(document.activeElement?.textContent).toBe('Kopieren')
  })

  it('arrow keys move focus past disabled items', () => {
    mount(<MenuHarness />)
    fire(document.activeElement!, key('keydown', 'ArrowDown'))
    expect(document.activeElement?.textContent).toBe('Löschen')
  })

  it('choosing an item runs it and closes the menu', () => {
    const onSelect = vi.fn()
    mount(<MenuHarness onSelect={onSelect} />)
    fire(document.activeElement!, new MouseEvent('click', { bubbles: true }))
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(document.querySelector('.ui-touch-popover-layer')?.getAttribute('data-state')).toBe('closing')
  })

  it('Escape closes and returns focus to the trigger', () => {
    mount(<MenuHarness initial={false} />)
    const trigger = document.querySelector('button')!
    trigger.focus()
    fire(trigger, new MouseEvent('click', { bubbles: true }))
    expect(document.activeElement?.textContent).toBe('Kopieren')
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(document.activeElement).toBe(trigger)
  })

  it('closes on a tap outside, but not after a drag that started inside', () => {
    mount(<MenuHarness />)
    const layer = document.querySelector('.ui-touch-popover-layer') as HTMLElement
    const panel = document.querySelector('.ui-touch-popover') as HTMLElement
    fire(panel, pointer('pointerdown'))
    fire(layer, new MouseEvent('click', { bubbles: true }))
    expect(layer.getAttribute('data-state')).toBe('open')
    fire(layer, pointer('pointerdown'))
    fire(layer, new MouseEvent('click', { bubbles: true }))
    expect(layer.getAttribute('data-state')).toBe('closing')
  })
})

describe('ContextMenu', () => {
  const target = () => document.querySelector('.ui-touch-context-target') as HTMLElement

  it('opens on right-click', () => {
    mount(
      <ContextMenu label="Foto" items={items}>
        <div tabIndex={0}>Foto</div>
      </ContextMenu>,
    )
    fire(target(), new MouseEvent('contextmenu', { bubbles: true, cancelable: true }))
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
    expect(target().getAttribute('aria-expanded')).toBe('true')
  })

  it('opens from the keyboard with Shift+F10', () => {
    mount(
      <ContextMenu label="Foto" items={items}>
        <div tabIndex={0}>Foto</div>
      </ContextMenu>,
    )
    fire(target(), key('keydown', 'F10', { shiftKey: true }))
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })

  it('opens after a long press and lifts the element while held', () => {
    vi.useFakeTimers()
    mount(
      <ContextMenu label="Foto" items={items} holdMs={450}>
        <div>Foto</div>
      </ContextMenu>,
    )
    fire(target(), pointer('pointerdown', { clientX: 10, clientY: 10 }))
    expect(target().hasAttribute('data-lifted')).toBe(true)
    expect(document.querySelector('[role="menu"]')).toBeNull()
    fire(target(), pointer('pointermove', { clientX: 12, clientY: 11 })) // tiny jitter is fine
    vi.advanceTimersByTime(460)
    fire(target(), pointer('pointerup'))
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
  })

  it('moving the finger cancels the long press (it was a scroll)', () => {
    vi.useFakeTimers()
    mount(
      <ContextMenu label="Foto" items={items} holdMs={450}>
        <div>Foto</div>
      </ContextMenu>,
    )
    fire(target(), pointer('pointerdown', { clientX: 10, clientY: 10 }))
    fire(target(), pointer('pointermove', { clientX: 10, clientY: 40 }))
    vi.advanceTimersByTime(600)
    expect(document.querySelector('[role="menu"]')).toBeNull()
    expect(target().hasAttribute('data-lifted')).toBe(false)
  })
})
