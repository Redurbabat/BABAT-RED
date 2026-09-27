import { afterEach, describe, expect, it, vi } from 'vitest'
import { Button, IconButton } from './Button'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

describe('Button', () => {
  it('renders a native button with type="button" by default', () => {
    const { container } = mount(<Button>Weiter</Button>)
    const button = container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.textContent).toBe('Weiter')
    expect(button.className).toContain('ui-touch-button')
  })

  it('maps variant, size and shape to modifier classes', () => {
    const { container } = mount(
      <Button variant="tinted" size="small" shape="capsule">
        Klein
      </Button>,
    )
    const cls = container.querySelector('button')!.className
    expect(cls).toContain('ui-touch-button--tinted')
    expect(cls).toContain('ui-touch-button--small')
    expect(cls).toContain('ui-touch-button--capsule')
  })

  it('sets data-pressed while a pointer is down and clears it on release', () => {
    const { container } = mount(<Button>Drück</Button>)
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, pointer('pointerup'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('clears the press when the browser cancels the pointer (e.g. scroll starts)', () => {
    const { container } = mount(<Button>Drück</Button>)
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    fire(button, pointer('pointercancel'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('shows the press for keyboard Space / Enter too', () => {
    const { container } = mount(<Button>Tastatur</Button>)
    const button = container.querySelector('button')!
    fire(button, key('keydown', ' '))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, key('keyup', ' '))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('keeps the caller handlers working', () => {
    const onPointerDown = vi.fn()
    const onClick = vi.fn()
    const { container } = mount(
      <Button onPointerDown={onPointerDown} onClick={onClick}>
        Beides
      </Button>,
    )
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    button.click()
    expect(onPointerDown).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('never shows a press when disabled', () => {
    const { container } = mount(<Button disabled>Aus</Button>)
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
    expect(button.disabled).toBe(true)
  })
})

describe('IconButton', () => {
  it('requires and applies an accessible label', () => {
    const { container } = mount(<IconButton icon="share" label="Teilen" />)
    const button = container.querySelector('button')!
    expect(button.getAttribute('aria-label')).toBe('Teilen')
    expect(button.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true')
  })

  it('exposes toggle state with aria-pressed when `selected` is given', () => {
    const { container, rerender } = mount(<IconButton icon="heart" label="Merken" selected={false} />)
    expect(container.querySelector('button')!.getAttribute('aria-pressed')).toBe('false')
    rerender(<IconButton icon="heart" label="Merken" selected />)
    expect(container.querySelector('button')!.getAttribute('aria-pressed')).toBe('true')
  })
})
