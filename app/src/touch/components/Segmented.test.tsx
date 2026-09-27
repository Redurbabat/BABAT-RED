import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Segmented, type SegmentedOption } from './Segmented'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const views: SegmentedOption[] = [
  { value: 'tag', label: 'Tag' },
  { value: 'woche', label: 'Woche' },
  { value: 'monat', label: 'Monat' },
  { value: 'jahr', label: 'Jahr' },
]

function query(container: HTMLElement) {
  const group = container.querySelector<HTMLElement>('[role="radiogroup"]')!
  const radios = [...container.querySelectorAll<HTMLButtonElement>('[role="radio"]')]
  const checked = () => radios.filter((r) => r.getAttribute('aria-checked') === 'true').map(accessibleText)
  const tabStops = () => radios.filter((r) => r.tabIndex === 0)
  return { group, radios, checked, tabStops }
}

/** Text a screen reader announces: content minus aria-hidden parts. */
function accessibleText(element: HTMLElement) {
  const clone = element.cloneNode(true) as HTMLElement
  for (const hidden of clone.querySelectorAll('[aria-hidden="true"]')) hidden.remove()
  return clone.textContent
}

function click(element: HTMLElement) {
  act(() => element.click())
}

/** Focus the element and send a key the way a browser would (keydown on the focused element). */
function press(element: HTMLElement, keyName: string) {
  act(() => element.focus())
  fire(element, key('keydown', keyName))
}

describe('Segmented', () => {
  it('is a labelled radiogroup of native buttons with role="radio"', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="woche" />)
    const { group, radios } = query(container)
    expect(group.getAttribute('aria-label')).toBe('Zeitraum')
    expect(radios).toHaveLength(4)
    for (const radio of radios) {
      expect(radio.tagName).toBe('BUTTON')
      expect(radio.type).toBe('button')
    }
    expect(radios.map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false', 'false'])
  })

  it('names each segment by its label once (the bold width-reserve copy is hidden)', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} />)
    const { radios } = query(container)
    expect(accessibleText(radios[0])).toBe('Tag')
    // The invisible bold copy exists (it reserves the width) but is aria-hidden.
    expect(radios[0].textContent).toBe('TagTag')
  })

  it('selects the first option when uncontrolled without defaultValue', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} />)
    expect(query(container).checked()).toEqual(['Tag'])
  })

  it('works uncontrolled: a click selects and reports once, re-clicking the selection is silent', () => {
    const onChange = vi.fn()
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="tag" onChange={onChange} />)
    const { radios, checked } = query(container)
    click(radios[2])
    expect(checked()).toEqual(['Monat'])
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('monat')
    click(radios[2])
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('works controlled: the value prop wins until the parent changes it', () => {
    const onChange = vi.fn()
    const { container, rerender } = mount(
      <Segmented label="Zeitraum" options={views} value="tag" onChange={onChange} />,
    )
    const { radios, checked } = query(container)
    click(radios[3])
    expect(onChange).toHaveBeenCalledWith('jahr')
    expect(checked()).toEqual(['Tag'])
    rerender(<Segmented label="Zeitraum" options={views} value="jahr" onChange={onChange} />)
    expect(checked()).toEqual(['Jahr'])
  })

  it('uses a roving tabindex: only the selected segment is a tab stop', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="monat" />)
    const { radios, tabStops } = query(container)
    expect(tabStops()).toEqual([radios[2]])
  })

  it('keeps one tab stop and hides the selection when the value matches no option', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} value="nichts" />)
    const { radios, checked, tabStops } = query(container)
    expect(checked()).toEqual([])
    expect(tabStops()).toEqual([radios[0]])
  })

  it('arrow keys move focus AND selection, wrapping at both ends', () => {
    const onChange = vi.fn()
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="jahr" onChange={onChange} />)
    const { radios, checked } = query(container)

    press(radios[3], 'ArrowRight')
    expect(checked()).toEqual(['Tag'])
    expect(document.activeElement).toBe(radios[0])

    press(radios[0], 'ArrowLeft')
    expect(checked()).toEqual(['Jahr'])
    expect(document.activeElement).toBe(radios[3])

    press(radios[3], 'ArrowUp')
    expect(checked()).toEqual(['Monat'])
    press(radios[2], 'ArrowDown')
    expect(checked()).toEqual(['Jahr'])
    expect(onChange.mock.calls.map((c) => c[0])).toEqual(['tag', 'jahr', 'monat', 'jahr'])
  })

  it('Home and End jump to the first and last segment', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="woche" />)
    const { radios, checked } = query(container)
    press(radios[1], 'End')
    expect(checked()).toEqual(['Jahr'])
    expect(document.activeElement).toBe(radios[3])
    press(radios[3], 'Home')
    expect(checked()).toEqual(['Tag'])
    expect(document.activeElement).toBe(radios[0])
  })

  it('skips disabled options when moving with the keyboard', () => {
    const options: SegmentedOption[] = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
      { value: 'c', label: 'C' },
      { value: 'd', label: 'D', disabled: true },
    ]
    const { container } = mount(<Segmented label="Buchstaben" options={options} defaultValue="a" />)
    const { radios, checked } = query(container)
    expect(radios[1].disabled).toBe(true)
    press(radios[0], 'ArrowRight')
    expect(checked()).toEqual(['C'])
    press(radios[2], 'ArrowRight')
    expect(checked()).toEqual(['A'])
    press(radios[0], 'End')
    expect(checked()).toEqual(['C'])
  })

  it('ignores keys that are not navigation and leaves them to the page', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="tag" />)
    const { radios, checked } = query(container)
    act(() => radios[0].focus())
    const tab = key('keydown', 'Tab')
    fire(radios[0], tab)
    expect(tab.defaultPrevented).toBe(false)
    const right = key('keydown', 'ArrowRight')
    fire(radios[0], right)
    expect(right.defaultPrevented).toBe(true)
    expect(checked()).toEqual(['Woche'])
  })

  it('does nothing when the whole control is disabled', () => {
    const onChange = vi.fn()
    const { container } = mount(
      <Segmented label="Zeitraum" options={views} defaultValue="tag" disabled onChange={onChange} />,
    )
    const { group, radios, checked } = query(container)
    expect(group.getAttribute('aria-disabled')).toBe('true')
    expect(radios.every((r) => r.disabled)).toBe(true)
    fire(radios[0], key('keydown', 'ArrowRight'))
    click(radios[1])
    expect(checked()).toEqual(['Tag'])
    expect(onChange).not.toHaveBeenCalled()
  })

  it('positions the thumb through --ui-touch-segmented-count / -index', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="woche" />)
    const { group, radios } = query(container)
    expect(group.style.getPropertyValue('--ui-touch-segmented-count')).toBe('4')
    expect(group.style.getPropertyValue('--ui-touch-segmented-index')).toBe('1')
    click(radios[3])
    expect(group.style.getPropertyValue('--ui-touch-segmented-index')).toBe('3')
  })

  it('restarts the thumb stretch on every change, but not on first render or re-render', () => {
    const { container, rerender } = mount(<Segmented label="Zeitraum" options={views} defaultValue="tag" />)
    const fill = () => container.querySelector<HTMLElement>('.ui-touch-segmented-thumb-fill')!
    const first = fill()
    expect(first.hasAttribute('data-stretch')).toBe(false)

    rerender(<Segmented label="Zeitraum" options={views} defaultValue="tag" />)
    expect(fill()).toBe(first)

    click(query(container).radios[1])
    const second = fill()
    expect(second).not.toBe(first) // new element → CSS animation starts again
    expect(second.hasAttribute('data-stretch')).toBe(true)

    click(query(container).radios[2])
    expect(fill()).not.toBe(second)
  })

  it('plays the stretch for a change made by the parent too, not only for taps', () => {
    const { container, rerender } = mount(<Segmented label="Zeitraum" options={views} value="tag" />)
    const fill = () => container.querySelector<HTMLElement>('.ui-touch-segmented-thumb-fill')!
    const first = fill()
    expect(first.hasAttribute('data-stretch')).toBe(false)
    rerender(<Segmented label="Zeitraum" options={views} value="monat" />)
    expect(fill()).not.toBe(first)
    expect(fill().hasAttribute('data-stretch')).toBe(true)
  })

  it('stays reachable by Tab when the selected option is disabled: the first enabled one is the tab stop', () => {
    const options: SegmentedOption[] = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B', disabled: true },
      { value: 'c', label: 'C' },
    ]
    const { container } = mount(<Segmented label="Buchstaben" options={options} value="b" />)
    const { radios, checked, tabStops } = query(container)
    expect(checked()).toEqual(['B'])
    expect(tabStops()).toEqual([radios[0]])
  })

  it('shows the press on the touched segment', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} />)
    const { radios } = query(container)
    fire(radios[2], pointer('pointerdown'))
    expect(radios[2].hasAttribute('data-pressed')).toBe(true)
    expect(radios[0].hasAttribute('data-pressed')).toBe(false)
    fire(radios[2], pointer('pointerup'))
    expect(radios[2].hasAttribute('data-pressed')).toBe(false)
  })

  it('takes part in forms through a hidden input when given a name', () => {
    const { container } = mount(<Segmented label="Zeitraum" options={views} defaultValue="woche" name="zeitraum" />)
    const hidden = container.querySelector<HTMLInputElement>('input[type="hidden"]')!
    expect(hidden.name).toBe('zeitraum')
    expect(hidden.value).toBe('woche')
    click(query(container).radios[0])
    expect(hidden.value).toBe('tag')
  })

  it('keeps caller onKeyDown working and lets it opt out with preventDefault', () => {
    const onKeyDown = vi.fn((event: React.KeyboardEvent) => event.preventDefault())
    const { container } = mount(
      <Segmented label="Zeitraum" options={views} defaultValue="tag" onKeyDown={onKeyDown} />,
    )
    const { radios, checked } = query(container)
    press(radios[0], 'ArrowRight')
    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(checked()).toEqual(['Tag'])
  })
})
