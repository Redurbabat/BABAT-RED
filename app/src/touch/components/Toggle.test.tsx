import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Toggle } from './Toggle'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function parts(container: HTMLElement) {
  return {
    label: container.querySelector('label')!,
    input: container.querySelector('input')!,
  }
}

function click(element: HTMLElement) {
  act(() => element.click())
}

describe('Toggle', () => {
  it('is a native checkbox with role="switch" inside a label, named by the visible text', () => {
    const { container } = mount(<Toggle label="WLAN" />)
    const { label, input } = parts(container)
    expect(label.className).toContain('ui-touch-toggle')
    expect(input.type).toBe('checkbox')
    expect(input.getAttribute('role')).toBe('switch')
    // The input sits inside the label, so the label text is its accessible name.
    expect(label.contains(input)).toBe(true)
    expect(label.textContent).toBe('WLAN')
    // Track and knob are decoration only.
    const decoration = label.querySelector('[aria-hidden="true"]')!
    expect(decoration.textContent).toBe('')
  })

  it('uses aria-label when there is no visible text', () => {
    const { container } = mount(<Toggle aria-label="Flugmodus" />)
    const { label, input } = parts(container)
    expect(input.getAttribute('aria-label')).toBe('Flugmodus')
    expect(label.textContent).toBe('')
  })

  it('works uncontrolled: defaultChecked is the start, a click flips the real checkbox', () => {
    const onChange = vi.fn()
    const { container } = mount(<Toggle label="Bluetooth" defaultChecked onChange={onChange} />)
    const { input } = parts(container)
    expect(input.checked).toBe(true)
    click(input)
    expect(input.checked).toBe(false)
    expect(onChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ type: 'change' }))
    click(input)
    expect(input.checked).toBe(true)
    expect(onChange).toHaveBeenLastCalledWith(true, expect.anything())
  })

  it('works controlled: the checked prop wins until the parent changes it', () => {
    const onChange = vi.fn()
    const { container, rerender } = mount(<Toggle label="Ton" checked={false} onChange={onChange} />)
    const { input } = parts(container)
    click(input)
    expect(onChange).toHaveBeenCalledWith(true, expect.anything())
    // Parent did not accept the change → the DOM stays off.
    expect(input.checked).toBe(false)
    rerender(<Toggle label="Ton" checked onChange={onChange} />)
    expect(input.checked).toBe(true)
  })

  it('toggles with Enter as well as Space (WAI-ARIA switch pattern)', () => {
    const onChange = vi.fn()
    const { container } = mount(<Toggle label="Standort" onChange={onChange} />)
    const { input } = parts(container)
    fire(input, key('keydown', 'Enter'))
    expect(input.checked).toBe(true)
    expect(onChange).toHaveBeenCalledWith(true, expect.anything())
    // Holding Enter must not machine-gun the switch.
    fire(input, key('keydown', 'Enter', { repeat: true }))
    expect(input.checked).toBe(true)
  })

  it('owns Enter completely: a held Enter neither re-toggles nor falls through (e.g. to a form submit)', () => {
    const onChange = vi.fn()
    const { container } = mount(<Toggle label="Standort" onChange={onChange} />)
    const { input } = parts(container)
    const first = key('keydown', 'Enter')
    fire(input, first)
    expect(first.defaultPrevented).toBe(true)
    const held = key('keydown', 'Enter', { repeat: true })
    fire(input, held)
    expect(held.defaultPrevented).toBe(true)
    expect(input.checked).toBe(true)
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('animates with transitions only, so nothing plays on first paint (reduced motion included)', () => {
    // A keyframe animation runs whenever an element is first rendered; a transition
    // only runs when the state changes. The switch must sit still until it is used.
    const css = readFileSync(join(import.meta.dirname, 'Toggle.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).not.toMatch(/(^|[\s;{])animation(-name)?\s*:/)
    expect(css).not.toMatch(/@keyframes/)
  })

  it('shows the press (knob stretch) on the whole label for pointer and keyboard', () => {
    const { container } = mount(<Toggle label="Dunkel" />)
    const { label, input } = parts(container)
    fire(input, pointer('pointerdown'))
    expect(label.hasAttribute('data-pressed')).toBe(true)
    fire(input, pointer('pointerup'))
    expect(label.hasAttribute('data-pressed')).toBe(false)

    fire(input, key('keydown', ' '))
    expect(label.hasAttribute('data-pressed')).toBe(true)
    fire(input, key('keyup', ' '))
    expect(label.hasAttribute('data-pressed')).toBe(false)
  })

  it('is inert when disabled: no press, no change', () => {
    const onChange = vi.fn()
    const { container } = mount(<Toggle label="Gesperrt" disabled onChange={onChange} />)
    const { label, input } = parts(container)
    expect(input.disabled).toBe(true)
    fire(input, pointer('pointerdown'))
    expect(label.hasAttribute('data-pressed')).toBe(false)
    fire(input, key('keydown', 'Enter'))
    expect(input.checked).toBe(false)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('forwards ref, name and other native props to the input; className to the label', () => {
    let node: HTMLInputElement | null = null
    const { container } = mount(
      <Toggle
        label="Updates"
        name="updates"
        value="ja"
        className="extra"
        ref={(el) => {
          node = el
        }}
      />,
    )
    const { label, input } = parts(container)
    expect(node).toBe(input)
    expect(input.name).toBe('updates')
    expect(input.value).toBe('ja')
    expect(label.className).toContain('extra')
  })

  it('puts the text before the switch with labelPosition="start"', () => {
    const { container } = mount(<Toggle label="Vorne" labelPosition="start" />)
    expect(parts(container).label.className).toContain('ui-touch-toggle--label-start')
  })

  it('draws the on-state from :checked, so visuals can never go stale', () => {
    const { container } = mount(<Toggle label="Echt" />)
    const { label, input } = parts(container)
    const onSelector = '.ui-touch-toggle-input:checked + .ui-touch-toggle-track > .ui-touch-toggle-knob'
    expect(container.querySelector(onSelector)).toBeNull()
    click(input)
    expect(container.querySelector(onSelector)).not.toBeNull()
    // No React-mirrored state for CSS to depend on.
    expect(label.outerHTML).not.toMatch(/data-checked|aria-checked|--checked|is-checked/)

    const css = readFileSync(join(import.meta.dirname, 'Toggle.css'), 'utf8')
    const onRule = new RegExp(onSelector.replace(/[.+]/g, (c) => `\\${c}`).replace(/ /g, '\\s*') + '\\s*\\{[^}]*translate:')
    expect(css).toMatch(onRule)
  })
})
