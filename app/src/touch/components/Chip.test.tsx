import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FilterChip, RemovableChip } from './Chip'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function click(element: HTMLElement) {
  act(() => element.click())
}

const css = () => readFileSync(join(import.meta.dirname, 'Chip.css'), 'utf8')

/** The body of the first CSS rule whose selector list contains `selector` exactly. */
function ruleBody(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*')
  const match = source.match(new RegExp(`(?:^|[},])\\s*${escaped}\\s*(?:,[^{]*)?\\{([^}]*)\\}`, 'm'))
  return match?.[1] ?? null
}

describe('FilterChip', () => {
  it('is a native toggle button: type="button", aria-pressed, named by its visible text', () => {
    const { container } = mount(<FilterChip>Vegan</FilterChip>)
    const button = container.querySelector('button')!
    expect(button.type).toBe('button')
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(button.textContent).toBe('Vegan')
    expect(button.className).toContain('ui-touch-chip')
    // The check mark is decoration; the pressed state carries the meaning.
    const glyphs = button.querySelectorAll('svg')
    expect(glyphs.length).toBeGreaterThan(0)
    for (const glyph of glyphs) expect(glyph.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('works uncontrolled: defaultSelected is the start, each click flips aria-pressed', () => {
    const onSelectedChange = vi.fn()
    const { container } = mount(
      <FilterChip defaultSelected onSelectedChange={onSelectedChange}>
        Heute
      </FilterChip>,
    )
    const button = container.querySelector('button')!
    expect(button.getAttribute('aria-pressed')).toBe('true')
    click(button)
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(onSelectedChange).toHaveBeenLastCalledWith(false, expect.objectContaining({ type: 'click' }))
    click(button)
    expect(button.getAttribute('aria-pressed')).toBe('true')
    expect(onSelectedChange).toHaveBeenLastCalledWith(true, expect.anything())
  })

  it('works controlled: the selected prop wins until the parent changes it', () => {
    const onSelectedChange = vi.fn()
    const { container, rerender } = mount(
      <FilterChip selected={false} onSelectedChange={onSelectedChange}>
        Favoriten
      </FilterChip>,
    )
    const button = container.querySelector('button')!
    click(button)
    expect(onSelectedChange).toHaveBeenCalledWith(true, expect.anything())
    expect(button.getAttribute('aria-pressed')).toBe('false')
    rerender(
      <FilterChip selected onSelectedChange={onSelectedChange}>
        Favoriten
      </FilterChip>,
    )
    expect(button.getAttribute('aria-pressed')).toBe('true')
  })

  it('lets an onClick handler veto the toggle with preventDefault()', () => {
    const onSelectedChange = vi.fn()
    const { container } = mount(
      <FilterChip onClick={(event) => event.preventDefault()} onSelectedChange={onSelectedChange}>
        Gesperrt
      </FilterChip>,
    )
    const button = container.querySelector('button')!
    click(button)
    expect(button.getAttribute('aria-pressed')).toBe('false')
    expect(onSelectedChange).not.toHaveBeenCalled()
  })

  it('shows the press spring for pointer and keyboard, and never when disabled', () => {
    const { container, rerender } = mount(<FilterChip>Drück</FilterChip>)
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, pointer('pointerup'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
    fire(button, key('keydown', ' '))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, key('keyup', ' '))
    expect(button.hasAttribute('data-pressed')).toBe(false)

    const onSelectedChange = vi.fn()
    rerender(
      <FilterChip disabled onSelectedChange={onSelectedChange}>
        Drück
      </FilterChip>,
    )
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
    click(button)
    expect(onSelectedChange).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe('false')
  })

  it('shows a leading glyph and keeps the check in the same slot', () => {
    const { container } = mount(<FilterChip icon="star">Beliebt</FilterChip>)
    const button = container.querySelector('button')!
    expect(button.className).toContain('ui-touch-chip--with-icon')
    const slot = button.querySelector('.ui-touch-chip-lead')!
    expect(slot.querySelector('.ui-touch-chip-icon')).not.toBeNull()
    expect(slot.querySelector('.ui-touch-chip-check')).not.toBeNull()
  })

  it('forwards ref and native props to the button', () => {
    let node: HTMLButtonElement | null = null
    const { container } = mount(
      <FilterChip
        name="filter"
        value="bio"
        className="extra"
        ref={(el) => {
          node = el
        }}
      >
        Bio
      </FilterChip>,
    )
    const button = container.querySelector('button')!
    expect(node).toBe(button)
    expect(button.name).toBe('filter')
    expect(button.value).toBe('bio')
    expect(button.className).toContain('extra')
  })

  it('draws the selected look from aria-pressed in the DOM, not from a mirrored class', () => {
    const { container } = mount(<FilterChip>Echt</FilterChip>)
    const button = container.querySelector('button')!
    click(button)
    expect(button.outerHTML).not.toMatch(/--selected|data-selected|is-selected/)

    const source = css()
    const fill = ruleBody(source, ".ui-touch-chip--filter[aria-pressed='true']")
    expect(fill).toMatch(/--ui-touch-chip-bg:\s*var\(--ui-color-accent-soft\)/)
    expect(fill).toMatch(/--ui-touch-chip-fg:\s*var\(--ui-color-accent\)/)
    // The check grows in on the bouncy spring (transform only).
    const check = ruleBody(source, ".ui-touch-chip--filter[aria-pressed='true'] .ui-touch-chip-check")
    expect(check).toMatch(/transform:\s*scale\(1\)/)
    expect(ruleBody(source, '.ui-touch-chip-check')).toMatch(/transform var\(--ui-spring-bouncy-duration\) var\(--ui-spring-bouncy\)/)
  })
})

describe('RemovableChip', () => {
  it('is a plain group: the label is text, removing is a separate named button', () => {
    const { container } = mount(<RemovableChip onRemove={() => {}}>Berlin</RemovableChip>)
    const root = container.firstElementChild as HTMLElement
    expect(root.tagName).toBe('SPAN')
    expect(root.className).toContain('ui-touch-chip')
    expect(root.textContent).toBe('Berlin')
    const buttons = root.querySelectorAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0].type).toBe('button')
    expect(buttons[0].getAttribute('aria-label')).toBe('Berlin entfernen')
  })

  it('accepts a custom remove label (e.g. another language)', () => {
    const { container } = mount(
      <RemovableChip onRemove={() => {}} removeLabel="Remove Berlin">
        Berlin
      </RemovableChip>,
    )
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Remove Berlin')
  })

  it('builds the name from mixed plain-text children and never uses an empty label', () => {
    const count = 3
    const { container, rerender } = mount(
      <RemovableChip onRemove={() => {}}>
        Berlin ({count})
      </RemovableChip>,
    )
    const button = () => container.querySelector('button')!
    expect(button().getAttribute('aria-label')).toBe('Berlin (3) entfernen')
    rerender(
      <RemovableChip onRemove={() => {}} removeLabel="  ">
        Berlin
      </RemovableChip>,
    )
    expect(button().getAttribute('aria-label')).toBe('Berlin entfernen')
  })

  it('falls back to a generic name when the label is not plain text', () => {
    const { container } = mount(
      <RemovableChip onRemove={() => {}}>
        <strong>Anna</strong>
      </RemovableChip>,
    )
    expect(container.querySelector('button')!.getAttribute('aria-label')).toBe('Entfernen')
  })

  it('calls onRemove on click and on Backspace / Delete (token-field convention)', () => {
    const onRemove = vi.fn()
    const { container } = mount(<RemovableChip onRemove={onRemove}>Paris</RemovableChip>)
    const button = container.querySelector('button')!
    click(button)
    expect(onRemove).toHaveBeenCalledTimes(1)
    fire(button, key('keydown', 'Backspace'))
    expect(onRemove).toHaveBeenCalledTimes(2)
    fire(button, key('keydown', 'Delete'))
    expect(onRemove).toHaveBeenCalledTimes(3)
    // Other keys do nothing; held keys do not repeat the removal.
    fire(button, key('keydown', 'a'))
    fire(button, key('keydown', 'Delete', { repeat: true }))
    expect(onRemove).toHaveBeenCalledTimes(3)
  })

  it('gives the remove button the press spring', () => {
    const { container } = mount(<RemovableChip onRemove={() => {}}>Rom</RemovableChip>)
    const button = container.querySelector('button')!
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, pointer('pointercancel'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('is inert when disabled: native disabled button, no press, no removal', () => {
    const onRemove = vi.fn()
    const { container } = mount(
      <RemovableChip onRemove={onRemove} disabled>
        Wien
      </RemovableChip>,
    )
    const button = container.querySelector('button')!
    expect(button.disabled).toBe(true)
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
    click(button)
    fire(button, key('keydown', 'Delete'))
    expect(onRemove).not.toHaveBeenCalled()
  })

  it('shows an optional leading glyph and forwards ref / props to the group', () => {
    let node: HTMLSpanElement | null = null
    const { container } = mount(
      <RemovableChip
        icon="note"
        onRemove={() => {}}
        data-id="x1"
        ref={(el) => {
          node = el
        }}
      >
        Jazz
      </RemovableChip>,
    )
    const root = container.firstElementChild as HTMLElement
    expect(node).toBe(root)
    expect(root.getAttribute('data-id')).toBe('x1')
    expect(root.className).toContain('ui-touch-chip--with-icon')
    expect(root.querySelector('.ui-touch-chip-icon')).not.toBeNull()
  })
})
