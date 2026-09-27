import { act, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Stepper, stepValue, type StepperProps } from './Stepper'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  vi.useRealTimers()
})

/** Advances fake timers inside act(), so React commits what the timers changed. */
function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function parts(container: HTMLElement) {
  const group = container.querySelector<HTMLElement>('[role="group"]')!
  const [minus, plus] = Array.from(container.querySelectorAll('button'))
  const output = container.querySelector('output')!
  return { group, minus, plus, output }
}

/** Text a screen reader gets from the live region (aria-hidden parts excluded). */
function spokenValue(output: HTMLElement) {
  return Array.from(output.children)
    .filter((child) => child.getAttribute('aria-hidden') !== 'true')
    .map((child) => child.textContent)
    .join('')
}

/** A keyboard / assistive-tech click (detail 0), inside act(). */
function click(target: HTMLElement) {
  act(() => target.click())
}

/** What the browser sends when the pointer slides off (React derives onPointerLeave from it). */
function slideOff(target: Element) {
  fire(target, pointer('pointerout', { relatedTarget: document.body }))
}

/** A pointer click (detail 1), as opposed to a keyboard / AT click (detail 0). */
function tap(target: Element) {
  fire(target, pointer('pointerdown'))
  fire(target, pointer('pointerup'))
  fire(target, new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
}

function Controlled(props: Partial<StepperProps> & { initial: number; onValue?: (n: number) => void }) {
  const { initial, onValue, ...rest } = props
  const [value, setValue] = useState(initial)
  return (
    <Stepper
      label="Anzahl"
      {...rest}
      value={value}
      onChange={(next) => {
        onValue?.(next)
        setValue(next)
      }}
    />
  )
}

describe('stepValue', () => {
  it('adds or subtracts one step', () => {
    expect(stepValue(4, 1, { min: 0, max: 10, step: 1 })).toBe(5)
    expect(stepValue(4, -1, { min: 0, max: 10, step: 1 })).toBe(3)
    expect(stepValue(5, 1, { step: 2.5 })).toBe(7.5)
  })

  it('clamps to min and max, also when the last step would overshoot', () => {
    expect(stepValue(10, 1, { min: 0, max: 10 })).toBe(10)
    expect(stepValue(0, -1, { min: 0, max: 10 })).toBe(0)
    expect(stepValue(9, 1, { min: 0, max: 10, step: 3 })).toBe(10)
    expect(stepValue(1, -1, { min: 0, max: 10, step: 3 })).toBe(0)
  })

  it('pulls an out-of-range value back into range', () => {
    expect(stepValue(15, -1, { min: 0, max: 10 })).toBe(10)
    expect(stepValue(-4, 1, { min: 0, max: 10 })).toBe(0)
  })

  it('is float-safe: rounds to the precision of the step (0.1 + 0.2 === 0.3)', () => {
    expect(stepValue(0.2, 1, { step: 0.1 })).toBe(0.3)
    expect(stepValue(0.3, -1, { step: 0.1 })).toBe(0.2)
    expect(stepValue(1.1, 1, { step: 0.01 })).toBe(1.11)
    let value = 0
    for (let i = 0; i < 10; i += 1) value = stepValue(value, 1, { step: 0.1 })
    expect(value).toBe(1)
    for (let i = 0; i < 13; i += 1) value = stepValue(value, -1, { step: 0.1 })
    expect(value).toBe(-0.3)
  })

  it('keeps the precision of an off-step min (0.05, 0.15, …)', () => {
    expect(stepValue(0.05, 1, { min: 0.05, max: 1, step: 0.1 })).toBe(0.15)
    expect(stepValue(0.15, 1, { min: 0.05, max: 1, step: 0.1 })).toBe(0.25)
  })

  it('snaps an off-grid value to the next step on the grid anchored at min', () => {
    expect(stepValue(0.25, 1, { min: 0, step: 0.1 })).toBe(0.3)
    expect(stepValue(0.25, -1, { min: 0, step: 0.1 })).toBe(0.2)
    expect(stepValue(2, 1, { min: 1, max: 9, step: 2 })).toBe(3)
    expect(stepValue(2, -1, { min: 1, max: 9, step: 2 })).toBe(1)
    // without a min the grid starts at 0 (like <input type="number">)
    expect(stepValue(4, 1, { step: 2.5 })).toBe(5)
    expect(stepValue(4, -1, { step: 2.5 })).toBe(2.5)
  })

  it('works without bounds and falls back to step 1 for a non-positive step', () => {
    expect(stepValue(-7, -1)).toBe(-8)
    expect(stepValue(5, 1, { step: 0 })).toBe(6)
    expect(stepValue(5, 1, { step: Number.NaN })).toBe(6)
  })
})

describe('Stepper', () => {
  it('renders a labelled group: minus button, live value, plus button', () => {
    const { container } = mount(<Stepper label="Personen" defaultValue={2} />)
    const { group, minus, plus, output } = parts(container)
    expect(group.getAttribute('aria-label')).toBe('Personen')
    expect(group.className).toContain('ui-touch-stepper')
    expect(minus.getAttribute('aria-label')).toBe('Weniger')
    expect(plus.getAttribute('aria-label')).toBe('Mehr')
    expect(minus.type).toBe('button')
    expect(output.getAttribute('aria-live')).toBe('polite')
    expect(spokenValue(output)).toBe('2')
    // DOM order = reading order: minus, value, plus
    expect(Array.from(group.querySelectorAll('button, output'))).toEqual([minus, output, plus])
  })

  it('accepts custom button labels', () => {
    const { container } = mount(<Stepper label="Menge" decrementLabel="Eins weniger" incrementLabel="Eins mehr" />)
    const { minus, plus } = parts(container)
    expect(minus.getAttribute('aria-label')).toBe('Eins weniger')
    expect(plus.getAttribute('aria-label')).toBe('Eins mehr')
  })

  it('uncontrolled: steps on click and reports the new value', () => {
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={3} onChange={onChange} />)
    const { minus, plus, output } = parts(container)
    tap(plus)
    expect(onChange).toHaveBeenLastCalledWith(4)
    expect(spokenValue(output)).toBe('4')
    click(minus) // keyboard / assistive tech click
    click(minus)
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(spokenValue(output)).toBe('2')
  })

  it('controlled: shows the value prop, not its own guess', () => {
    const onChange = vi.fn()
    const { container, rerender } = mount(<Stepper label="Anzahl" value={5} onChange={onChange} />)
    const { plus, output } = parts(container)
    click(plus)
    expect(onChange).toHaveBeenCalledWith(6)
    expect(spokenValue(output)).toBe('5')
    rerender(<Stepper label="Anzahl" value={6} onChange={onChange} />)
    expect(spokenValue(parts(container).output)).toBe('6')
  })

  it('formats the value with `format` and steps float-safely', () => {
    const { container } = mount(
      <Stepper label="Gewicht" defaultValue={0.2} step={0.1} format={(n) => `${n.toFixed(1)} kg`} />,
    )
    const { plus, output } = parts(container)
    expect(spokenValue(output)).toBe('0.2 kg')
    click(plus)
    expect(spokenValue(output)).toBe('0.3 kg')
  })

  it('marks the button at a bound as unavailable but keeps it focusable (focus is not lost)', () => {
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={8} min={0} max={9} onChange={onChange} />)
    const { minus, plus } = parts(container)
    plus.focus()
    click(plus)
    expect(plus.getAttribute('aria-disabled')).toBe('true')
    expect(minus.getAttribute('aria-disabled')).toBe(null)
    // natively disabled buttons drop focus in browsers: keep it enabled, block it ourselves
    expect(plus.disabled).toBe(false)
    expect(document.activeElement).toBe(plus)
    click(plus)
    tap(plus)
    expect(onChange).toHaveBeenCalledTimes(1)
    fire(plus, pointer('pointerdown'))
    expect(plus.hasAttribute('data-pressed')).toBe(false)
  })

  it('min bound disables the minus button', () => {
    const { container } = mount(<Stepper label="Anzahl" defaultValue={1} min={1} max={5} />)
    const { minus, plus } = parts(container)
    expect(minus.getAttribute('aria-disabled')).toBe('true')
    expect(plus.getAttribute('aria-disabled')).toBe(null)
  })

  it('disabled: both buttons are natively disabled', () => {
    const { container } = mount(<Stepper label="Anzahl" defaultValue={2} disabled />)
    const { minus, plus, group } = parts(container)
    expect(minus.disabled).toBe(true)
    expect(plus.disabled).toBe(true)
    expect(group.hasAttribute('data-disabled')).toBe(true)
  })

  it('shows the press on the pressed button only', () => {
    const { container } = mount(<Stepper label="Anzahl" defaultValue={2} />)
    const { minus, plus } = parts(container)
    fire(plus, pointer('pointerdown'))
    expect(plus.hasAttribute('data-pressed')).toBe(true)
    expect(minus.hasAttribute('data-pressed')).toBe(false)
    fire(plus, pointer('pointerup'))
    expect(plus.hasAttribute('data-pressed')).toBe(false)
  })

  it('keyboard: ArrowUp / ArrowDown step, Home / End jump to the bounds', () => {
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={4} min={1} max={9} onChange={onChange} />)
    const { plus, output } = parts(container)
    const up = key('keydown', 'ArrowUp')
    fire(plus, up)
    expect(up.defaultPrevented).toBe(true)
    expect(spokenValue(output)).toBe('5')
    fire(plus, key('keydown', 'ArrowDown'))
    fire(plus, key('keydown', 'ArrowDown'))
    expect(spokenValue(output)).toBe('3')
    fire(plus, key('keydown', 'End'))
    expect(spokenValue(output)).toBe('9')
    fire(plus, key('keydown', 'Home'))
    expect(spokenValue(output)).toBe('1')
    expect(onChange.mock.calls.map(([n]) => n)).toEqual([5, 4, 3, 9, 1])
    const other = key('keydown', 'a')
    fire(plus, other)
    expect(other.defaultPrevented).toBe(false)
  })

  it('rolls the number: old value leaves (hidden from AT), new value enters, direction follows the change', () => {
    const { container } = mount(<Stepper label="Anzahl" defaultValue={4} />)
    const { minus, plus, output } = parts(container)
    expect(output.querySelector('.ui-touch-stepper-digit--in')).toBe(null) // no roll on first render
    click(plus)
    expect(output.getAttribute('data-direction')).toBe('up')
    const leaving = output.querySelector('.ui-touch-stepper-digit--out')!
    expect(leaving.textContent).toBe('4')
    expect(leaving.getAttribute('aria-hidden')).toBe('true')
    expect(output.querySelector('.ui-touch-stepper-digit--in')!.textContent).toBe('5')
    click(minus)
    expect(output.getAttribute('data-direction')).toBe('down')
    expect(output.querySelector('.ui-touch-stepper-digit--out')!.textContent).toBe('5')
    expect(spokenValue(output)).toBe('4')
    fire(output.querySelector('.ui-touch-stepper-digit--out')!, new Event('animationend', { bubbles: true }))
    expect(output.querySelector('.ui-touch-stepper-digit--out')).toBe(null)
    expect(spokenValue(output)).toBe('4')
  })

  it('rolls for external (controlled) changes too', () => {
    const { container, rerender } = mount(<Stepper label="Anzahl" value={7} />)
    rerender(<Stepper label="Anzahl" value={3} />)
    const { output } = parts(container)
    expect(output.getAttribute('data-direction')).toBe('down')
    expect(output.querySelector('.ui-touch-stepper-digit--out')!.textContent).toBe('7')
  })

  it('submits with a form when `name` is given', () => {
    const { container } = mount(<Stepper label="Anzahl" name="count" defaultValue={2} />)
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]')!
    expect(hidden.name).toBe('count')
    expect(hidden.value).toBe('2')
    click(parts(container).plus)
    expect(hidden.value).toBe('3')
  })

  it('does not submit its value while disabled, like a native control', () => {
    const { container, rerender } = mount(
      <form>
        <Stepper label="Anzahl" name="count" defaultValue={2} />
      </form>,
    )
    const form = () => new FormData(container.querySelector('form')!)
    expect(form().get('count')).toBe('2')
    rerender(
      <form>
        <Stepper label="Anzahl" name="count" defaultValue={2} disabled />
      </form>,
    )
    expect(form().has('count')).toBe(false)
  })

  it('starts at min (0 when min is unbounded) and clamps the default into range', () => {
    const cases: Array<[Partial<StepperProps>, string]> = [
      [{ min: 3 }, '3'],
      [{ min: -Infinity }, '0'],
      [{ min: -Infinity, max: -5 }, '-5'],
      [{ defaultValue: 50, max: 10 }, '10'],
      [{ defaultValue: -2 }, '0'],
    ]
    for (const [props, shown] of cases) {
      const view = render(<Stepper label="Anzahl" format={String} {...props} />)
      const { minus, output } = parts(view.container)
      expect(spokenValue(output)).toBe(shown)
      if (props.min === -Infinity) expect(minus.getAttribute('aria-disabled')).toBe(null)
      view.unmount()
    }
  })

  it('reserves the width of the widest bound, so the buttons stay put while the digit count changes', () => {
    const { container, rerender } = mount(
      <Stepper label="Anzahl" defaultValue={5} min={-50} max={1000} format={(n) => `${n} m`} />,
    )
    const { output } = parts(container)
    const reserved = () =>
      Array.from(output.querySelectorAll('.ui-touch-stepper-sizer'), (el) => [el.textContent, el.getAttribute('aria-hidden')])
    expect(reserved()).toEqual([
      ['-50 m', 'true'],
      ['1000 m', 'true'],
    ])
    expect(spokenValue(output)).toBe('5 m')
    // an unbounded side reserves nothing (its width is unknowable)
    rerender(<Stepper label="Anzahl" defaultValue={5} min={0} max={Infinity} format={(n) => `${n} m`} />)
    expect(reserved()).toEqual([['0 m', 'true']])
  })
})

describe('Stepper hold-to-repeat', () => {
  it('waits 400 ms, then repeats every 100 ms, accelerating to 50 ms', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} min={0} max={1000} onChange={onChange} />)
    const { plus, output } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(399)
    expect(onChange).not.toHaveBeenCalled()
    wait(1) // t = 400
    expect(onChange).toHaveBeenLastCalledWith(1)
    wait(99)
    expect(onChange).toHaveBeenCalledTimes(1)
    wait(1) // t = 500 (first gap 100 ms)
    expect(onChange).toHaveBeenCalledTimes(2)
    wait(89)
    expect(onChange).toHaveBeenCalledTimes(2)
    wait(1) // t = 590 (gap 90 ms)
    expect(onChange).toHaveBeenCalledTimes(3)
    wait(210) // 670, 740, 800
    expect(onChange).toHaveBeenCalledTimes(6)
    wait(500) // floor reached: every 50 ms
    expect(onChange).toHaveBeenCalledTimes(16)
    wait(500)
    expect(onChange).toHaveBeenCalledTimes(26)
    expect(onChange.mock.calls.map(([n]) => n)).toEqual(Array.from({ length: 26 }, (_, i) => i + 1))
    expect(spokenValue(output)).toBe('26')
  })

  it('stops on release and swallows the click that ends a hold', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} max={100} onChange={onChange} />)
    const { plus } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(500) // 2 steps
    fire(plus, pointer('pointerup'))
    fire(plus, new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
    wait(1000)
    expect(onChange).toHaveBeenCalledTimes(2)
    // a plain tap afterwards steps normally again
    tap(plus)
    expect(onChange).toHaveBeenCalledTimes(3)
    expect(onChange).toHaveBeenLastCalledWith(3)
  })

  it('a short tap steps exactly once', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} onChange={onChange} />)
    const { minus, plus } = parts(container)
    tap(plus)
    wait(1000)
    expect(onChange).toHaveBeenCalledTimes(1)
    fire(minus, pointer('pointerdown'))
    wait(200)
    fire(minus, pointer('pointerup'))
    fire(minus, new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
    wait(1000)
    expect(onChange.mock.calls.map(([n]) => n)).toEqual([1, 0])
  })

  it('stops when the pointer leaves or is cancelled', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} onChange={onChange} />)
    const { plus } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(450)
    slideOff(plus)
    wait(1000)
    expect(onChange).toHaveBeenCalledTimes(1)
    fire(plus, pointer('pointerdown'))
    wait(450)
    fire(plus, pointer('pointercancel'))
    wait(1000)
    expect(onChange).toHaveBeenCalledTimes(2)
    // a keyboard click after an interrupted hold is not swallowed
    click(plus)
    expect(onChange).toHaveBeenCalledTimes(3)
  })

  it('stops at the bound and leaves no timer running', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} max={3} onChange={onChange} />)
    const { plus } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(3000)
    expect(onChange.mock.calls.map(([n]) => n)).toEqual([1, 2, 3])
    expect(plus.getAttribute('aria-disabled')).toBe('true')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('works controlled, reading the latest value between ticks', () => {
    vi.useFakeTimers()
    const seen: number[] = []
    const { container } = mount(<Controlled initial={10} min={-100} step={5} onValue={(n) => seen.push(n)} />)
    const { minus, output } = parts(container)
    fire(minus, pointer('pointerdown'))
    wait(590) // 3 steps in a single act batch
    expect(seen).toEqual([5, 0, -5])
    expect(spokenValue(output)).toBe('-5')
  })

  it('stops a running hold when the stepper becomes disabled', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()
    const { container, rerender } = mount(<Stepper label="Anzahl" defaultValue={0} onChange={onChange} />)
    const { group, plus } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(450)
    expect(onChange).toHaveBeenCalledTimes(1)
    rerender(<Stepper label="Anzahl" defaultValue={0} onChange={onChange} disabled />)
    wait(1000)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(group.hasAttribute('data-repeating')).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('marks the live value busy while repeating, so a screen reader announces where it stops', () => {
    vi.useFakeTimers()
    const { container } = mount(<Stepper label="Anzahl" defaultValue={0} />)
    const { group, plus, output } = parts(container)
    fire(plus, pointer('pointerdown'))
    wait(300)
    expect(output.hasAttribute('aria-busy')).toBe(false) // not repeating yet
    wait(300) // steps at 400, 500, 590
    expect(group.hasAttribute('data-repeating')).toBe(true)
    expect(output.getAttribute('aria-busy')).toBe('true')
    fire(plus, pointer('pointerup'))
    expect(output.hasAttribute('aria-busy')).toBe(false)
    expect(spokenValue(output)).toBe('3')
  })

  it('clears its timer on unmount', () => {
    vi.useFakeTimers()
    const view = render(<Stepper label="Anzahl" defaultValue={0} />)
    fire(parts(view.container).plus, pointer('pointerdown'))
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
