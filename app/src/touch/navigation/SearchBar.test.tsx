import { act, useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SearchBar } from './SearchBar'
import { fire, key, render } from '../test/render'

let cleanup: (() => void) | undefined
beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
})
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  const form = view.container.querySelector<HTMLFormElement>('form')!
  const input = view.container.querySelector<HTMLInputElement>('input')!
  return {
    ...view,
    form,
    input,
    cancel: () => view.container.querySelector<HTMLButtonElement>('.ui-touch-search-cancel')!,
    clear: () => view.container.querySelector<HTMLButtonElement>('.ui-touch-search-clear'),
  }
}

/** What typing does: the browser sets the value, then fires `input`. */
function type(input: HTMLInputElement, text: string) {
  // The prototype setter keeps React's value tracker honest.
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  setter.call(input, text)
  fire(input, new Event('input', { bubbles: true }))
}

const focus = (el: HTMLElement) => act(() => el.focus())
const blur = (el: HTMLElement) => act(() => el.blur())
const click = (el: HTMLElement) => act(() => el.click())

describe('SearchBar semantics', () => {
  it('is a search landmark with a labelled search input', () => {
    const { form, input } = mount(<SearchBar label="Kontakte durchsuchen" placeholder="Suchen" />)
    expect(form.getAttribute('role')).toBe('search')
    expect(input.type).toBe('search')
    expect(input.getAttribute('aria-label')).toBe('Kontakte durchsuchen')
    expect(input.placeholder).toBe('Suchen')
    expect(input.getAttribute('enterkeyhint')).toBe('search')
  })

  it('defaults the label to "Suchen" and draws the search glyph decoratively', () => {
    const { form, input } = mount(<SearchBar />)
    expect(input.getAttribute('aria-label')).toBe('Suchen')
    expect(form.querySelector('.ui-touch-search-icon')?.getAttribute('aria-hidden')).toBe('true')
  })
})

describe('SearchBar value', () => {
  it('uncontrolled: typing updates the field and reports every change', () => {
    const onChange = vi.fn()
    const { input } = mount(<SearchBar defaultValue="Ber" onChange={onChange} />)
    expect(input.value).toBe('Ber')
    type(input, 'Berlin')
    expect(input.value).toBe('Berlin')
    expect(onChange).toHaveBeenLastCalledWith('Berlin')
  })

  it('controlled: the value prop wins until the parent updates it', () => {
    const onChange = vi.fn()
    const { input, rerender } = mount(<SearchBar value="Genf" onChange={onChange} />)
    type(input, 'Genfer')
    expect(onChange).toHaveBeenLastCalledWith('Genfer')
    expect(input.value).toBe('Genf')
    rerender(<SearchBar value="Genfer See" onChange={onChange} />)
    expect(input.value).toBe('Genfer See')
  })

  it('shows a clear button only while there is text; it empties the field and keeps focus', () => {
    const onChange = vi.fn()
    const { input, clear } = mount(<SearchBar onChange={onChange} />)
    expect(clear()).toBeNull()
    focus(input)
    type(input, 'Zug')
    const button = clear()!
    expect(button.getAttribute('aria-label')).toBe('Eingabe löschen')
    expect(button.type).toBe('button')
    click(button)
    expect(onChange).toHaveBeenLastCalledWith('')
    expect(input.value).toBe('')
    expect(clear()).toBeNull()
    expect(document.activeElement).toBe(input)
  })

  it('submits the current text without reloading the page', () => {
    const onSubmit = vi.fn()
    const { form, input } = mount(<SearchBar onSubmit={onSubmit} />)
    type(input, 'Basel')
    const submit = new Event('submit', { bubbles: true, cancelable: true })
    fire(form, submit)
    expect(submit.defaultPrevented).toBe(true)
    expect(onSubmit).toHaveBeenCalledWith('Basel')
  })

  it('hides the keyboard after submitting so the results show, unless told not to', () => {
    const first = mount(<SearchBar />)
    focus(first.input)
    type(first.input, 'Sion')
    fire(first.form, new Event('submit', { bubbles: true, cancelable: true }))
    expect(document.activeElement).not.toBe(first.input)
    // Still searching: the results for "Sion" stay on screen.
    expect(first.form.hasAttribute('data-active')).toBe(true)
    first.unmount()
    cleanup = undefined

    const second = mount(<SearchBar blurOnSubmit={false} />)
    focus(second.input)
    type(second.input, 'Sion')
    fire(second.form, new Event('submit', { bubbles: true, cancelable: true }))
    expect(document.activeElement).toBe(second.input)
  })
})

describe('SearchBar cancel', () => {
  it('reveals "Abbrechen" while focused and hides it again on blur when empty', () => {
    const { form, input, cancel } = mount(<SearchBar />)
    expect(form.hasAttribute('data-active')).toBe(false)
    expect(cancel().textContent).toBe('Abbrechen')
    expect(cancel().tabIndex).toBe(-1) // hidden: not in the tab order
    focus(input)
    expect(form.hasAttribute('data-active')).toBe(true)
    expect(cancel().tabIndex).toBe(0)
    blur(input)
    expect(form.hasAttribute('data-active')).toBe(false)
  })

  it('stays active after blur while there is text (results are showing)', () => {
    const { form, input } = mount(<SearchBar />)
    focus(input)
    type(input, 'Luzern')
    blur(input)
    expect(form.hasAttribute('data-active')).toBe(true)
  })

  it('stays active while focus moves between its own controls', () => {
    const { form, input, cancel } = mount(<SearchBar />)
    focus(input)
    focus(cancel())
    expect(form.hasAttribute('data-active')).toBe(true)
  })

  it('pressing Cancel does not steal focus first (the tap must land on a visible button)', () => {
    const { input, cancel } = mount(<SearchBar />)
    focus(input)
    const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    fire(cancel(), down)
    expect(down.defaultPrevented).toBe(true)
  })

  it('Cancel clears, blurs and reports the cancel', () => {
    const onCancel = vi.fn()
    const onChange = vi.fn()
    const { form, input, cancel } = mount(<SearchBar onCancel={onCancel} onChange={onChange} />)
    focus(input)
    type(input, 'Chur')
    click(cancel())
    expect(input.value).toBe('')
    expect(onChange).toHaveBeenLastCalledWith('')
    expect(document.activeElement).not.toBe(input)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(form.hasAttribute('data-active')).toBe(false)
  })

  it('uses a custom cancel label', () => {
    const { cancel } = mount(<SearchBar cancelLabel="Fertig" />)
    expect(cancel().textContent).toBe('Fertig')
  })

  it('Escape clears first, a second Escape leaves the search; handled keys are not passed on to overlays', () => {
    const onCancel = vi.fn()
    const { form, input } = mount(<SearchBar onCancel={onCancel} />)
    focus(input)
    type(input, 'Thun')
    const first = key('keydown', 'Escape')
    fire(input, first)
    expect(first.defaultPrevented).toBe(true)
    expect(input.value).toBe('')
    expect(document.activeElement).toBe(input)
    expect(onCancel).not.toHaveBeenCalled()
    const second = key('keydown', 'Escape')
    fire(input, second)
    expect(second.defaultPrevented).toBe(true)
    expect(document.activeElement).not.toBe(input)
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(form.hasAttribute('data-active')).toBe(false)
  })

  it('Escape that only ends an IME composition (e.g. Japanese input) keeps the text and the search', () => {
    const onChange = vi.fn()
    const { form, input } = mount(<SearchBar onChange={onChange} />)
    focus(input)
    type(input, 'きょうと')
    onChange.mockClear()
    const escape = key('keydown', 'Escape', { isComposing: true })
    fire(input, escape)
    expect(escape.defaultPrevented).toBe(false)
    expect(onChange).not.toHaveBeenCalled()
    expect(input.value).toBe('きょうと')
    expect(document.activeElement).toBe(input)
    expect(form.hasAttribute('data-active')).toBe(true)
  })

  it('controlled: Cancel asks the parent to clear', () => {
    function Controlled() {
      const [value, setValue] = useState('Aarau')
      return <SearchBar value={value} onChange={setValue} />
    }
    const { input, cancel } = mount(<Controlled />)
    focus(input)
    click(cancel())
    expect(input.value).toBe('')
  })
})

describe('SearchBar geometry (transform-only shrink)', () => {
  it('shrinks the field background by the width the cancel button needs', () => {
    const { form, input } = mount(<SearchBar />)
    // happy-dom has no layout: a 300 px field whose cancel box is 81 px wide.
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetWidth')
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
      configurable: true,
      get(this: HTMLElement) {
        if (this.classList.contains('ui-touch-search-bg')) return 300
        return this.classList.contains('ui-touch-search-cancel-clip') ? 81 : 0
      },
    })
    try {
      focus(input)
    } finally {
      if (original) Object.defineProperty(HTMLElement.prototype, 'offsetWidth', original)
      else Reflect.deleteProperty(HTMLElement.prototype, 'offsetWidth')
    }
    expect(Number(form.style.getPropertyValue('--ui-touch-search-shrink'))).toBeCloseTo(219 / 300, 3)
    expect(form.style.getPropertyValue('--ui-touch-search-cancel-width')).toBe('81px')
  })

  it('never divides by zero before layout exists', () => {
    const { form, input } = mount(<SearchBar />)
    focus(input)
    expect(form.style.getPropertyValue('--ui-touch-search-shrink')).toBe('1')
  })
})

describe('SearchBar first render', () => {
  // happy-dom runs no CSS transitions: stand in for the browser's CSS animations
  // and record which element's running animations get jumped to their end.
  let finished: string[] = []
  beforeEach(() => {
    finished = []
    vi.spyOn(Element.prototype, 'getAnimations').mockImplementation(function (this: Element) {
      const name = this.getAttribute('class') ?? this.tagName
      return [{ finish: () => finished.push(name) } as unknown as Animation]
    })
  })
  afterEach(() => vi.restoreAllMocks())

  it('a field that is already filled appears in its final state (no shrink, no clear-button pop on load)', () => {
    mount(<SearchBar defaultValue="Bern" />)
    expect(finished).toContain('ui-touch-search-bg')
    expect(finished).toContain('ui-touch-search-clear-disc')
  })

  it('focusing and typing later still animate: nothing is cut short', () => {
    const { input } = mount(<SearchBar />)
    finished = []
    focus(input)
    type(input, 'Bern')
    expect(finished).toEqual([])
  })
})
