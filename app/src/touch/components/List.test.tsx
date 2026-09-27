import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { List, ListRow } from './List'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => cleanup?.())

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function rows(container: HTMLElement) {
  return [...container.querySelectorAll<HTMLLIElement>('.ui-touch-list-row')]
}

function content(row: Element) {
  return row.querySelector<HTMLElement>('.ui-touch-list-row-content')!
}

const indexOf = (row: HTMLElement) => row.style.getPropertyValue('--ui-touch-list-index')
const hasDivider = (row: HTMLElement) => row.classList.contains('ui-touch-list-row--divider')

describe('List', () => {
  it('is a section holding a semantic <ul> of <li> rows, inset-grouped by default', () => {
    const { container } = mount(
      <List>
        <ListRow title="WLAN" />
        <ListRow title="Bluetooth" />
      </List>,
    )
    const section = container.querySelector('section')!
    const list = section.querySelector('ul')!
    expect(list.classList.contains('ui-touch-list')).toBe(true)
    expect(list.classList.contains('ui-touch-list--inset')).toBe(true)
    expect([...list.children].map((child) => child.tagName)).toEqual(['LI', 'LI'])
    expect(rows(container).map((row) => row.textContent)).toEqual(['WLAN', 'Bluetooth'])
  })

  it('has a full-bleed plain variant', () => {
    const { container } = mount(
      <List variant="plain">
        <ListRow title="Eins" />
      </List>,
    )
    const list = container.querySelector('ul')!
    expect(list.classList.contains('ui-touch-list--plain')).toBe(true)
    expect(list.classList.contains('ui-touch-list--inset')).toBe(false)
  })

  it('names the list by its header and describes it by its footer', () => {
    const { container, rerender } = mount(
      <List header="Verbindungen" footer="Gilt für alle Geräte.">
        <ListRow title="WLAN" />
      </List>,
    )
    const list = container.querySelector('ul')!
    const header = container.querySelector('.ui-touch-list-header')!
    const footer = container.querySelector('.ui-touch-list-footer')!
    expect(header.textContent).toBe('Verbindungen')
    expect(footer.textContent).toBe('Gilt für alle Geräte.')
    expect(list.getAttribute('aria-labelledby')).toBe(header.id)
    expect(list.getAttribute('aria-describedby')).toBe(footer.id)
    // Header and footer sit outside the list, so they are not counted as items.
    expect(list.contains(header)).toBe(false)

    rerender(
      <List>
        <ListRow title="WLAN" />
      </List>,
    )
    expect(container.querySelector('.ui-touch-list-header')).toBeNull()
    expect(list.hasAttribute('aria-labelledby')).toBe(false)
    expect(list.hasAttribute('aria-describedby')).toBe(false)
  })

  it('numbers the rows for the staggered entrance, skipping conditional gaps and flattening arrays', () => {
    const extra = ['C', 'D'].map((t) => <ListRow key={t} title={t} />)
    const { container } = mount(
      <List appear>
        <ListRow title="A" />
        {false}
        {null}
        <ListRow title="B" />
        {extra}
      </List>,
    )
    expect(container.querySelector('ul')!.classList.contains('ui-touch-list--appear')).toBe(true)
    expect(rows(container).map(indexOf)).toEqual(['0', '1', '2', '3'])
  })

  it('only marks the list for the entrance when appear is set', () => {
    const { container } = mount(
      <List>
        <ListRow title="A" />
      </List>,
    )
    expect(container.querySelector('ul')!.classList.contains('ui-touch-list--appear')).toBe(false)
  })

  it('lets an explicit index win, and a row outside a List has none', () => {
    const { container, rerender } = mount(
      <List appear>
        <ListRow title="A" index={5} />
        <ListRow title="B" />
      </List>,
    )
    expect(rows(container).map(indexOf)).toEqual(['5', '1'])
    rerender(
      <ul>
        <ListRow title="Allein" />
      </ul>,
    )
    expect(indexOf(rows(container)[0])).toBe('')
  })

  it('draws a divider under every row except the last, and moves it when rows change', () => {
    const titles = (n: number) => ['A', 'B', 'C', 'D'].slice(0, n)
    const list = (n: number) => (
      <List>
        {titles(n).map((t) => (
          <ListRow key={t} title={t} />
        ))}
      </List>
    )
    const { container, rerender } = mount(list(3))
    expect(rows(container).map(hasDivider)).toEqual([true, true, false])
    rerender(list(4))
    expect(rows(container).map(hasDivider)).toEqual([true, true, true, false])
    rerender(list(1))
    expect(rows(container).map(hasDivider)).toEqual([false])
  })

  it('counts rows inside a fragment one by one, so a conditional group keeps its dividers', () => {
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {})
    const extras = (on: boolean) =>
      on && (
        <>
          <ListRow title="Proxy" />
          <ListRow title="DNS" />
        </>
      )
    const { container, rerender } = mount(
      <List appear>
        <ListRow title="WLAN" />
        {extras(true)}
        <ListRow title="VPN" />
      </List>,
    )
    expect(rows(container).map((row) => row.textContent)).toEqual(['WLAN', 'Proxy', 'DNS', 'VPN'])
    expect(rows(container).map(indexOf)).toEqual(['0', '1', '2', '3'])
    expect(rows(container).map(hasDivider)).toEqual([true, true, true, false])

    // A group at the end: only its last row goes without a divider.
    rerender(
      <List appear>
        <ListRow title="WLAN" />
        {extras(true)}
        {extras(true)}
      </List>,
    )
    expect(rows(container).map(hasDivider)).toEqual([true, true, true, true, false])
    // Unkeyed rows of two fragments must not collide as React keys.
    expect(errors).not.toHaveBeenCalled()
    errors.mockRestore()
  })

  it('keeps existing rows mounted when a conditional row appears before them, so their entrance does not replay', () => {
    const list = (withNew: boolean) => (
      <List appear>
        {withNew && <ListRow title="Neu" />}
        <ListRow title="A" />
        <ListRow title="B" />
      </List>
    )
    const { container, rerender } = mount(list(false))
    const [rowA, rowB] = rows(container)
    rerender(list(true))
    const after = rows(container)
    expect(after.map((row) => row.textContent)).toEqual(['Neu', 'A', 'B'])
    expect(after[1]).toBe(rowA)
    expect(after[2]).toBe(rowB)
    expect(after.map(indexOf)).toEqual(['0', '1', '2'])
  })

  it('lets a row opt out of its divider explicitly', () => {
    const { container } = mount(
      <List>
        <ListRow title="A" divider={false} />
        <ListRow title="B" />
        <ListRow title="C" />
      </List>,
    )
    expect(rows(container).map(hasDivider)).toEqual([false, true, false])
  })
})

describe('ListRow', () => {
  it('with onClick is one native button filling the row', () => {
    const onClick = vi.fn()
    const { container } = mount(
      <List>
        <ListRow title="Allgemein" onClick={onClick} />
      </List>,
    )
    const row = rows(container)[0]
    const target = content(row)
    expect(target.tagName).toBe('BUTTON')
    expect((target as HTMLButtonElement).type).toBe('button')
    // The whole row is the target: the button is the row's only child.
    expect(row.children.length).toBe(1)
    expect(row.firstElementChild).toBe(target)
    act(() => target.click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('with href is a link carrying target and rel', () => {
    const { container } = mount(
      <List>
        <ListRow title="Hilfe" href="/hilfe" target="_blank" rel="noreferrer" />
      </List>,
    )
    const link = content(rows(container)[0])
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/hilfe')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.getAttribute('rel')).toBe('noreferrer')
  })

  it('without an action is a plain, unfocusable div that never shows a press', () => {
    const { container } = mount(
      <List>
        <ListRow title="Version" detail="2.4.1" />
      </List>,
    )
    const row = rows(container)[0]
    const box = content(row)
    expect(box.tagName).toBe('DIV')
    expect(row.querySelector('a, button, [tabindex]')).toBeNull()
    fire(box, pointer('pointerdown'))
    expect(box.hasAttribute('data-pressed')).toBe(false)
  })

  it('shows the chevron automatically for links and buttons only, unless overridden', () => {
    const chevron = (ui: React.ReactNode) => {
      const view = render(<List>{ui}</List>)
      const found = view.container.querySelector('.ui-touch-list-row-chevron')
      const hidden = found?.getAttribute('aria-hidden') ?? null
      view.unmount()
      return found ? hidden : 'none'
    }
    expect(chevron(<ListRow title="Link" href="/x" />)).toBe('true')
    expect(chevron(<ListRow title="Knopf" onClick={() => {}} />)).toBe('true')
    expect(chevron(<ListRow title="Info" />)).toBe('none')
    expect(chevron(<ListRow title="Ohne" onClick={() => {}} chevron={false} />)).toBe('none')
    expect(chevron(<ListRow title="Mit" chevron />)).toBe('true')
  })

  it('reads as one sentence: title, subtitle, detail and trailing text; decoration stays hidden', () => {
    const { container } = mount(
      <List>
        <ListRow
          title="WLAN"
          subtitle="Zuhause"
          detail="Verbunden"
          trailing={<span>neu</span>}
          leading={{ glyph: 'wifi', tint: 'info' }}
          onClick={() => {}}
        />
      </List>,
    )
    const button = content(rows(container)[0])
    for (const text of ['WLAN', 'Zuhause', 'Verbunden', 'neu']) expect(button.textContent).toContain(text)
    const svgs = [...button.querySelectorAll('svg')]
    expect(svgs.length).toBe(2) // tile glyph + chevron
    expect(svgs.every((svg) => svg.getAttribute('aria-hidden') === 'true')).toBe(true)
    expect(rows(container)[0].classList.contains('ui-touch-list-row--subtitle')).toBe(true)
  })

  it('highlights while pressed and lets go when the browser takes the pointer for scrolling', () => {
    const { container } = mount(
      <List>
        <ListRow title="Mitteilungen" onClick={() => {}} />
      </List>,
    )
    const button = content(rows(container)[0])
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, pointer('pointercancel'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('shows the press for Enter on a link row too', () => {
    const { container } = mount(
      <List>
        <ListRow title="Datenschutz" href="#datenschutz" />
      </List>,
    )
    const link = content(rows(container)[0])
    fire(link, key('keydown', 'Enter'))
    expect(link.hasAttribute('data-pressed')).toBe(true)
    fire(link, key('keyup', 'Enter'))
    expect(link.hasAttribute('data-pressed')).toBe(false)
  })

  it('Space presses a button row but not a link row (Space scrolls; it never follows a link)', () => {
    const { container } = mount(
      <List>
        <ListRow title="Knopf" onClick={() => {}} />
        <ListRow title="Link" href="#link" />
      </List>,
    )
    const [button, link] = rows(container).map(content)
    fire(button, key('keydown', ' '))
    expect(button.hasAttribute('data-pressed')).toBe(true)
    fire(button, key('keyup', ' '))
    fire(link, key('keydown', ' '))
    expect(link.hasAttribute('data-pressed')).toBe(false)
    fire(link, key('keyup', ' '))
    fire(link, key('keydown', 'Enter'))
    expect(link.hasAttribute('data-pressed')).toBe(true)
  })

  it('disabled: a button row is natively disabled and never pressed', () => {
    const onClick = vi.fn()
    const { container } = mount(
      <List>
        <ListRow title="Gesperrt" onClick={onClick} disabled />
      </List>,
    )
    const button = content(rows(container)[0]) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(false)
  })

  it('disabled: a link row drops its href, stays announced as a disabled link and ignores clicks', () => {
    const onClick = vi.fn()
    const { container } = mount(
      <List>
        <ListRow title="Gesperrt" href="/weg" onClick={onClick} disabled />
      </List>,
    )
    const link = content(rows(container)[0])
    expect(link.tagName).toBe('A')
    expect(link.hasAttribute('href')).toBe(false)
    expect(link.getAttribute('role')).toBe('link')
    expect(link.getAttribute('aria-disabled')).toBe('true')
    act(() => link.click())
    expect(onClick).not.toHaveBeenCalled()
    fire(link, pointer('pointerdown'))
    expect(link.hasAttribute('data-pressed')).toBe(false)
  })

  it('renders a leading {glyph, tint} as a coloured tile: named tints by class, any colour by style', () => {
    const { container } = mount(
      <List>
        <ListRow title="Akku" leading={{ glyph: 'bolt', tint: 'success' }} />
        <ListRow title="Töne" leading={{ glyph: 'bell', tint: '#e8465b', ink: '#000' }} />
        <ListRow title="Eigenes" leading={<img alt="" data-own="" />} />
      </List>,
    )
    const [named, custom, own] = rows(container)
    const namedTile = named.querySelector<HTMLElement>('.ui-touch-list-tile')!
    expect(namedTile.classList.contains('ui-touch-list-tile--success')).toBe(true)
    expect(namedTile.getAttribute('aria-hidden')).toBe('true')
    expect(namedTile.querySelector('svg')).not.toBeNull()

    const customTile = custom.querySelector<HTMLElement>('.ui-touch-list-tile')!
    expect(customTile.style.getPropertyValue('--ui-touch-list-tile-bg')).toBe('#e8465b')
    expect(customTile.style.getPropertyValue('--ui-touch-list-tile-ink')).toBe('#000')

    expect(own.querySelector('.ui-touch-list-tile')).toBeNull()
    expect(own.querySelector('.ui-touch-list-row-leading [data-own]')).not.toBeNull()
  })

  it('passes li props through and keeps the caller style next to the index', () => {
    const { container } = mount(
      <List appear>
        <ListRow title="A" id="zeile-a" className="extra" style={{ color: 'red' }} />
      </List>,
    )
    const row = rows(container)[0]
    expect(row.id).toBe('zeile-a')
    expect(row.classList.contains('extra')).toBe(true)
    expect(row.style.color).toBe('red')
    expect(indexOf(row)).toBe('0')
  })
})

describe('ListRow as a choice (selected)', () => {
  const check = (row: Element) => row.querySelector('.ui-touch-list-row-check')

  it('a selected button row is a pressed toggle button with a check mark instead of the chevron', () => {
    const { container } = mount(
      <List header="Sortieren nach">
        <ListRow title="Datum" selected onClick={() => {}} />
        <ListRow title="Distanz" selected={false} onClick={() => {}} />
        <ListRow title="Einstellungen" onClick={() => {}} />
      </List>,
    )
    const [chosen, other, plain] = rows(container)
    expect(content(chosen).tagName).toBe('BUTTON')
    expect(content(chosen).getAttribute('aria-pressed')).toBe('true')
    expect(content(other).getAttribute('aria-pressed')).toBe('false')
    // Not selectable: no pressed state at all, the usual chevron.
    expect(content(plain).hasAttribute('aria-pressed')).toBe(false)
    expect(check(plain)).toBeNull()
    expect(plain.querySelector('.ui-touch-list-row-chevron')).not.toBeNull()

    for (const row of [chosen, other]) {
      expect(row.querySelector('.ui-touch-list-row-chevron')).toBeNull()
      // The check is decoration: the state is announced once, by aria-pressed.
      expect(check(row)?.getAttribute('aria-hidden')).toBe('true')
      expect(content(row).contains(check(row))).toBe(true)
    }
  })

  it('keeps the check in the layout while not selected, so the text never jumps', () => {
    const { container, rerender } = mount(
      <List>
        <ListRow title="Datum" selected={false} onClick={() => {}} />
      </List>,
    )
    const before = check(rows(container)[0])
    expect(before).not.toBeNull()
    rerender(
      <List>
        <ListRow title="Datum" selected onClick={() => {}} />
      </List>,
    )
    expect(check(rows(container)[0])).toBe(before)
  })

  it('selected goes to the button, other props still land on the li', () => {
    const { container } = mount(
      <List>
        <ListRow title="Datum" selected onClick={() => {}} id="sort-datum" data-wert="datum" />
      </List>,
    )
    const row = rows(container)[0]
    expect(row.id).toBe('sort-datum')
    expect(row.getAttribute('data-wert')).toBe('datum')
    expect(row.hasAttribute('aria-pressed')).toBe(false)
    expect(row.hasAttribute('selected')).toBe(false)
    expect(content(row).getAttribute('aria-pressed')).toBe('true')
  })

  it('reads the title (and subtitle / detail) as the name; the state comes from aria-pressed alone', () => {
    const { container } = mount(
      <List>
        <ListRow title="Distanz" detail="km" selected onClick={() => {}} />
      </List>,
    )
    expect(content(rows(container)[0]).textContent).toBe('Distanzkm')
  })

  it('a click still reaches onClick, so the app decides what the choice does', () => {
    const onClick = vi.fn()
    const { container } = mount(
      <List>
        <ListRow title="Datum" selected={false} onClick={onClick} />
      </List>,
    )
    act(() => content(rows(container)[0]).click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('an explicit chevron still wins', () => {
    const { container } = mount(
      <List>
        <ListRow title="Datum" selected chevron onClick={() => {}} />
      </List>,
    )
    expect(rows(container)[0].querySelector('.ui-touch-list-row-chevron')).not.toBeNull()
  })

  it('a link or static row cannot carry the state, so it shows no check either', () => {
    const { container } = mount(
      <List>
        <ListRow title="Link" href="#x" selected />
        <ListRow title="Info" selected />
      </List>,
    )
    for (const row of rows(container)) {
      expect(check(row)).toBeNull()
      expect(row.querySelector('[aria-pressed]')).toBeNull()
    }
  })
})

describe('List stylesheet', () => {
  const css = readFileSync(join(import.meta.dirname, 'List.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  it('caps the stagger delay at 350 ms (35 ms per row)', () => {
    expect(css).toMatch(/animation-delay:\s*min\(\s*calc\(\s*var\(--ui-touch-list-index,\s*0\)\s*\*\s*35ms\s*\)\s*,\s*350ms\s*\)/)
  })

  it('under reduced motion rows only fade, with no delay', () => {
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/animation-delay:\s*0ms/)
    expect(reduced).toMatch(/animation:\s*ui-touch-list-fade\b/)
  })

  it('the check mark is drawn from aria-pressed, hidden without leaving the layout, and only grows under full motion', () => {
    const rule = (selector: RegExp) => {
      const match = new RegExp(`(?:^|\\})\\s*${selector.source}\\s*\\{([^}]*)\\}`).exec(css)
      return match?.[1] ?? ''
    }
    const resting = rule(/\.ui-touch-list-row-check/)
    expect(resting).toMatch(/opacity:\s*0\b/)
    expect(resting).not.toMatch(/display:\s*none/)
    expect(resting).toMatch(/color:\s*var\(--ui-color-accent\)/)
    const shown = rule(/\.ui-touch-list-row-content\[aria-pressed='true'\]\s+\.ui-touch-list-row-check/)
    expect(shown).toMatch(/opacity:\s*1\b/)
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/\.ui-touch-list-row-check\s*\{[^}]*(scale|transform):\s*none/)
  })

  it('pressed rows only highlight: they never scale or move', () => {
    const pressedRules = [...css.matchAll(/([^{}]*\.ui-touch-list-row-content\[data-pressed\]\s*\{([^}]*)\})/g)]
    expect(pressedRules.length).toBeGreaterThan(0)
    for (const [, , body] of pressedRules) {
      expect(body).not.toMatch(/\b(transform|scale|translate)\s*:/)
    }
  })
})

describe('ListRow with swipe actions', () => {
  it('wraps exactly the row content, so the row (and its hairline) slides while the li stays put', () => {
    const { container } = mount(
      <List>
        <ListRow title="Lea" onClick={() => {}} swipe={{ trailing: [{ label: 'Löschen', tone: 'danger', onSelect: () => {} }] }} />
        <ListRow title="Ben" />
      </List>,
    )
    const [first, second] = rows(container)
    const swipe = first.querySelector('.ui-touch-swipe')!
    expect(swipe.parentElement).toBe(first)
    expect(swipe.querySelector('.ui-touch-swipe-content > .ui-touch-list-row-content')).toBe(content(first))
    // The action is a real button after the row, reachable by keyboard and screen readers.
    expect(first.querySelector('.ui-touch-swipe-action')?.textContent).toContain('Löschen')
    expect(second.querySelector('.ui-touch-swipe')).toBeNull()
  })

  it('keeps the row before its actions in the DOM, so Tab goes row → actions → next row', () => {
    const { container } = mount(
      <List>
        <ListRow title="Lea" onClick={() => {}} swipe={{ trailing: [{ label: 'Löschen', onSelect: () => {} }] }} />
        <ListRow title="Ben" onClick={() => {}} />
      </List>,
    )
    const order = [...container.querySelectorAll('button')].map((b) => b.getAttribute('aria-label') ?? b.textContent)
    expect(order).toEqual(['Lea', 'Löschen: Lea', 'Ben'])
  })

  it('names the actions after a string title, unless swipe.context says otherwise', () => {
    const trailing = [{ label: 'Löschen', onSelect: () => {} }]
    const { container } = mount(
      <List>
        <ListRow title="Nachtfahrt" swipe={{ trailing }} />
        <ListRow title="Nachtfahrt" subtitle="12 km" swipe={{ trailing, context: 'Nachtfahrt vom 3. Mai' }} />
        <ListRow title={<b>Fett</b>} swipe={{ trailing }} />
        <ListRow title="Ohne" swipe={{ trailing, context: '' }} />
      </List>,
    )
    const names = rows(container).map((row) => row.querySelector('.ui-touch-swipe-action')!.getAttribute('aria-label'))
    expect(names).toEqual(['Löschen: Nachtfahrt', 'Löschen: Nachtfahrt vom 3. Mai', null, null])
    // The visible label stays short.
    expect(rows(container)[0].querySelector('.ui-touch-swipe-action')!.textContent).toBe('Löschen')
  })

  it('runs the action and keeps the row click separate', () => {
    const onDelete = vi.fn()
    const onOpen = vi.fn()
    const { container } = mount(
      <List>
        <ListRow title="Lea" onClick={onOpen} swipe={{ trailing: [{ label: 'Löschen', onSelect: onDelete }] }} />
      </List>,
    )
    const [row] = rows(container)
    act(() => content(row).click())
    expect(onOpen).toHaveBeenCalledTimes(1)
    act(() => row.querySelector<HTMLButtonElement>('.ui-touch-swipe-action')!.click())
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
