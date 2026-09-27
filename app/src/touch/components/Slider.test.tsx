import { act, createRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Slider, valueToProgress } from './Slider'
import { fire, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function parts(container: HTMLElement) {
  const root = container.querySelector<HTMLElement>('.ui-touch-slider')!
  const input = container.querySelector<HTMLInputElement>('input[type="range"]')!
  return { root, input, progress: () => root.style.getPropertyValue('--ui-touch-slider-progress') }
}

/** What a finger drag does: the browser sets the value, then fires `input`. */
function drag(input: HTMLInputElement, value: number) {
  // Use the prototype setter so React's value tracker sees a real change.
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, String(value))
  fire(input, new Event('input', { bubbles: true }))
}

/**
 * A form reset in the order the HTML spec (and browsers) use: the `reset`
 * event fires first, then each control goes back to its default. happy-dom's
 * own form.reset() does it the other way round.
 */
function browserReset(form: HTMLFormElement) {
  if (!form.dispatchEvent(new Event('reset', { bubbles: true, cancelable: true }))) return
  for (const input of form.querySelectorAll('input')) input.value = input.defaultValue
}

describe('valueToProgress', () => {
  it('maps the value to 0..1 within min..max', () => {
    expect(valueToProgress(25, 0, 100)).toBe(0.25)
    expect(valueToProgress(0, -50, 50)).toBe(0.5)
    expect(valueToProgress(0.3, 0, 1)).toBeCloseTo(0.3)
  })

  it('clamps values outside the range', () => {
    expect(valueToProgress(-10, 0, 100)).toBe(0)
    expect(valueToProgress(150, 0, 100)).toBe(1)
  })

  it('is 0 for an empty or inverted range and for NaN (never divides by zero)', () => {
    expect(valueToProgress(5, 5, 5)).toBe(0)
    expect(valueToProgress(5, 10, 0)).toBe(0)
    expect(valueToProgress(Number.NaN, 0, 1)).toBe(0)
  })
})

describe('Slider', () => {
  it('renders a native range input with min / max / step and an accessible name', () => {
    const { container } = mount(<Slider label="Lautstärke" min={0} max={10} step={0.5} defaultValue={4} />)
    const { root, input } = parts(container)
    expect(root).not.toBe(null)
    expect(input.min).toBe('0')
    expect(input.max).toBe('10')
    expect(input.step).toBe('0.5')
    expect(input.value).toBe('4')
    expect(input.getAttribute('aria-label')).toBe('Lautstärke')
    expect(container.querySelector('label')).toBe(null)
  })

  it('can show the label visibly, connected with <label for>', () => {
    const { container } = mount(<Slider label="Helligkeit" showLabel />)
    const { input } = parts(container)
    const label = container.querySelector('label')!
    expect(label.textContent).toBe('Helligkeit')
    expect(label.htmlFor).toBe(input.id)
    expect(input.id).not.toBe('')
    expect(input.hasAttribute('aria-label')).toBe(false)
  })

  it('uncontrolled: the fill follows the DOM value on every input event', () => {
    const onChange = vi.fn()
    const { container } = mount(<Slider label="Lautstärke" defaultValue={25} onChange={onChange} />)
    const { input, progress } = parts(container)
    expect(progress()).toBe('0.25')
    drag(input, 75)
    expect(onChange).toHaveBeenCalledWith(75)
    expect(typeof onChange.mock.calls[0][0]).toBe('number')
    expect(progress()).toBe('0.75')
    drag(input, 10)
    expect(progress()).toBe('0.1')
  })

  it('uses the native midpoint when no value is given', () => {
    const { container } = mount(<Slider label="Lautstärke" min={-20} max={20} />)
    expect(parts(container).progress()).toBe('0.5')
  })

  it('controlled: the fill shows the value prop, not the unaccepted drag', () => {
    const onChange = vi.fn()
    const { container, rerender } = mount(<Slider label="Lautstärke" value={40} onChange={onChange} />)
    const { input, progress } = parts(container)
    expect(progress()).toBe('0.4')
    drag(input, 60)
    expect(onChange).toHaveBeenCalledWith(60)
    expect(progress()).toBe('0.4')
    rerender(<Slider label="Lautstärke" value={60} onChange={onChange} />)
    expect(progress()).toBe('0.6')
  })

  it('respects a custom range for the fill', () => {
    const { container } = mount(<Slider label="Temperatur" min={16} max={28} defaultValue={19} />)
    expect(parts(container).progress()).toBe('0.25')
  })

  it('exposes a formatted value to assistive tech with valueText', () => {
    const { container } = mount(<Slider label="Helligkeit" defaultValue={30} valueText={(n) => `${n} Prozent`} />)
    const { input } = parts(container)
    expect(input.getAttribute('aria-valuetext')).toBe('30 Prozent')
    drag(input, 55)
    expect(input.getAttribute('aria-valuetext')).toBe('55 Prozent')
  })

  it('shows decorative glyphs at the ends, hidden from assistive tech', () => {
    const { container } = mount(<Slider label="Helligkeit" minGlyph="moon" maxGlyph="sun" />)
    const { root, input } = parts(container)
    const glyphs = root.querySelectorAll('svg')
    expect(glyphs).toHaveLength(2)
    for (const glyph of glyphs) expect(glyph.getAttribute('aria-hidden')).toBe('true')
    const order = Array.from(root.querySelectorAll('svg, input'))
    expect(order).toEqual([glyphs[0], input, glyphs[1]])
  })

  it('renders no glyphs when none are given', () => {
    const { container } = mount(<Slider label="Lautstärke" />)
    expect(parts(container).input).not.toBe(null)
    expect(container.querySelectorAll('svg')).toHaveLength(0)
  })

  it('passes disabled, name, id and ref to the input and className to the wrapper', () => {
    const ref = createRef<HTMLInputElement>()
    const { container } = mount(
      <Slider label="Lautstärke" ref={ref} id="vol" name="volume" disabled className="extra" />,
    )
    const { root, input } = parts(container)
    expect(ref.current).toBe(input)
    expect(input.disabled).toBe(true)
    expect(input.id).toBe('vol')
    expect(input.name).toBe('volume')
    expect(root.className).toContain('extra')
    expect(input.className).not.toContain('extra')
  })

  it('calls a caller onInput handler too', () => {
    const onInput = vi.fn()
    const { container } = mount(<Slider label="Lautstärke" onInput={onInput} />)
    drag(parts(container).input, 30)
    expect(onInput).toHaveBeenCalledTimes(1)
  })

  it('uncontrolled: the fill follows a form reset back to the default', async () => {
    const { container } = mount(
      <form>
        <Slider label="Lautstärke" defaultValue={20} />
      </form>,
    )
    const { input, progress } = parts(container)
    drag(input, 90)
    expect(progress()).toBe('0.9')
    await act(async () => {
      browserReset(container.querySelector('form')!)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(input.value).toBe('20')
    expect(progress()).toBe('0.2')
  })

  it('uncontrolled: the fill follows a form reset even when the page re-renders during the reset event', async () => {
    // A native <button type="reset"> + an onReset state update: React renders
    // (and runs effects) before the browser restores the controls.
    function Settings() {
      const [resets, setResets] = useState(0)
      return (
        <form data-resets={resets} onReset={() => flushSync(() => setResets((n) => n + 1))}>
          <Slider label="Lautstärke" defaultValue={20} />
        </form>
      )
    }
    const { container } = mount(<Settings />)
    const { input, progress } = parts(container)
    const form = container.querySelector('form')!
    drag(input, 90)
    await act(async () => {
      browserReset(form)
      await new Promise((resolve) => setTimeout(resolve, 0))
    })
    expect(form.dataset.resets).toBe('1')
    expect(input.value).toBe('20')
    expect(progress()).toBe('0.2')
  })
})
