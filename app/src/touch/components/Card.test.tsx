import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { createPortal } from 'react-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CARD_TILT_MAX, Card, cardTilt } from './Card'
import { fire, key, pointer, render } from '../test/render'

let cleanup: (() => void) | undefined
const realMatchMedia = window.matchMedia

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
}

beforeEach(() => mockReducedMotion(false))
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  window.matchMedia = realMatchMedia
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

function parts(container: HTMLElement) {
  return {
    card: container.querySelector<HTMLElement>('.ui-touch-card')!,
    action: container.querySelector<HTMLElement>('.ui-touch-card-action'),
  }
}

const RECT = { left: 100, top: 50, width: 200, height: 100 }

describe('cardTilt', () => {
  it('is flat at the centre and lifts the edge under the pointer by at most 4°', () => {
    expect(CARD_TILT_MAX).toBe(4)
    const centre = cardTilt({ x: 200, y: 100 }, RECT)
    expect(Object.is(centre.rotateX, 0) && Object.is(centre.rotateY, 0)).toBe(true)
    // Top-left corner: top edge towards the viewer (−rotateX), left edge towards the viewer (+rotateY).
    // Lifting (not dipping) matters: a dipping edge would slide out from under the pointer under
    // perspective, fire pointerleave, flatten, and flicker at the edges.
    expect(cardTilt({ x: 100, y: 50 }, RECT)).toEqual({ rotateX: -4, rotateY: 4 })
    expect(cardTilt({ x: 300, y: 150 }, RECT)).toEqual({ rotateX: 4, rotateY: -4 })
  })

  it('clamps pointers outside the card (fast moves, sub-pixel edges)', () => {
    expect(cardTilt({ x: 5000, y: -900 }, RECT)).toEqual({ rotateX: -4, rotateY: -4 })
    expect(cardTilt({ x: -5000, y: 900 }, RECT)).toEqual({ rotateX: 4, rotateY: 4 })
  })

  it('rounds to hundredths and returns flat for an empty rect instead of NaN', () => {
    expect(cardTilt({ x: 100, y: 0 }, { left: 0, top: 0, width: 300, height: 90 }).rotateY).toBe(1.33)
    expect(cardTilt({ x: 10, y: 10 }, { left: 0, top: 0, width: 0, height: 0 })).toEqual({ rotateX: 0, rotateY: 0 })
    expect(cardTilt({ x: 150, y: 50 }, { left: 0, top: 0, width: 200, height: 100 }, 2)).toEqual({ rotateX: 0, rotateY: -1 })
  })
})

describe('Card', () => {
  it('a static card is an article with a heading group and nothing focusable', () => {
    const { container } = mount(
      <Card title="Wetter" eyebrow="Heute" subtitle="Sonnig, 24°">
        Am Nachmittag leichter Wind.
      </Card>,
    )
    const { card, action } = parts(container)
    expect(card.tagName).toBe('ARTICLE')
    // The `title` prop is the heading — never the HTML tooltip attribute.
    expect(card.hasAttribute('title')).toBe(false)
    const group = card.querySelector('hgroup')!
    expect(group.querySelector('h3')!.textContent).toBe('Wetter')
    expect([...group.querySelectorAll('p')].map((p) => p.textContent)).toEqual(['Heute', 'Sonnig, 24°'])
    expect(card.textContent).toContain('Am Nachmittag leichter Wind.')
    expect(action).toBe(null)
    expect(card.querySelectorAll('a, button, [tabindex]').length).toBe(0)
    fire(card, pointer('pointerdown'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
  })

  it('uses the requested heading level', () => {
    const { container } = mount(<Card title="Neu" headingLevel={2} />)
    expect(container.querySelector('h2')!.textContent).toBe('Neu')
    expect(container.querySelector('h3')).toBe(null)
  })

  it('href: the whole card is one link, named by the title and described by eyebrow + subtitle', () => {
    const { container } = mount(
      <Card title="Die besten Apps" eyebrow="Heute" subtitle="Unsere Auswahl" href="/heute">
        Text
      </Card>,
    )
    const { card, action } = parts(container)
    expect(card.querySelectorAll('a, button').length).toBe(1)
    expect(action!.tagName).toBe('A')
    expect(action!.getAttribute('href')).toBe('/heute')
    expect(action!.textContent).toBe('Die besten Apps')
    expect(action!.closest('h3')).not.toBe(null)
    const described = action!
      .getAttribute('aria-describedby')!
      .split(' ')
      .map((id) => document.getElementById(id)!.textContent)
    expect(described).toEqual(['Heute', 'Unsere Auswahl'])
    expect(card.className).toContain('ui-touch-card--interactive')
  })

  it('onClick: the card becomes a native button that calls the handler', () => {
    const onClick = vi.fn()
    const { container } = mount(<Card title="Öffnen" onClick={onClick} />)
    const { action } = parts(container)
    expect(action!.tagName).toBe('BUTTON')
    expect((action as HTMLButtonElement).type).toBe('button')
    expect(action!.hasAttribute('aria-describedby')).toBe(false)
    act(() => action!.click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('href + onClick stays a link and still calls the handler (client-side routing)', () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    const { container } = mount(<Card title="Route" href="/route" onClick={onClick} />)
    const { action } = parts(container)
    expect(action!.tagName).toBe('A')
    act(() => action!.click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('press: a finger on the card sets data-pressed on the card and clears on release or cancel', () => {
    const { container } = mount(<Card title="Drück" onClick={() => {}} />)
    const { card, action } = parts(container)
    fire(action!, pointer('pointerdown'))
    expect(card.hasAttribute('data-pressed')).toBe(true)
    fire(action!, pointer('pointerup'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
    fire(action!, pointer('pointerdown'))
    fire(action!, pointer('pointercancel'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
  })

  it('pressing a control inside the card does not press the card', () => {
    const { container } = mount(
      <Card title="App" href="/app">
        <button type="button">Laden</button>
      </Card>,
    )
    const { card } = parts(container)
    const inner = [...card.querySelectorAll('button')].find((b) => b.textContent === 'Laden')!
    fire(inner, pointer('pointerdown'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
    fire(inner, key('keydown', 'Enter'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
  })

  it('events from a portal child (an overlay opened from the card body) never press or tilt the card', () => {
    // React bubbles portal events through the component tree, so the card's handlers see them.
    const host = document.createElement('div')
    document.body.appendChild(host)
    try {
      const { container } = mount(
        <Card title="Mit Menü" href="/m">
          {createPortal(
            <div>
              <button type="button">Im Overlay</button>
              <p>Overlay-Text</p>
            </div>,
            host,
          )}
        </Card>,
      )
      const { card } = parts(container)
      const overlayButton = host.querySelector('button')!
      const overlayText = host.querySelector('p')!

      fire(overlayButton, pointer('pointerdown'))
      expect(card.hasAttribute('data-pressed')).toBe(false)
      fire(overlayText, pointer('pointerdown'))
      expect(card.hasAttribute('data-pressed')).toBe(false)
      fire(overlayButton, key('keydown', 'Enter'))
      expect(card.hasAttribute('data-pressed')).toBe(false)

      card.getBoundingClientRect = () => ({ ...RECT, right: 300, bottom: 150, x: 100, y: 50, toJSON() {} })
      fire(card, pointer('pointermove', { pointerType: 'mouse', clientX: 300, clientY: 50 }))
      expect(card.hasAttribute('data-tilting')).toBe(true)
      // Moving on into the overlay flattens the card instead of tilting it towards a far-away pointer.
      fire(overlayText, pointer('pointermove', { pointerType: 'mouse', clientX: 900, clientY: 700 }))
      expect(card.hasAttribute('data-tilting')).toBe(false)
      expect(card.style.getPropertyValue('--ui-touch-card-tilt-x')).toBe('')
    } finally {
      host.remove()
    }
  })

  it('an interactive card still calls the caller’s pointer, key and focus handlers', () => {
    const handlers = {
      onPointerDown: vi.fn(),
      onPointerUp: vi.fn(),
      onPointerCancel: vi.fn(),
      onPointerMove: vi.fn(),
      onKeyDown: vi.fn(),
      onKeyUp: vi.fn(),
      onBlur: vi.fn(),
    }
    const { container } = mount(<Card title="Alles" href="/a" {...handlers} />)
    const { action } = parts(container)
    fire(action!, pointer('pointerdown'))
    fire(action!, pointer('pointerup'))
    fire(action!, pointer('pointercancel'))
    fire(action!, pointer('pointermove', { pointerType: 'mouse' }))
    fire(action!, key('keydown', 'Enter'))
    fire(action!, key('keyup', 'Enter'))
    fire(action!, new FocusEvent('focusout', { bubbles: true }))
    for (const [name, handler] of Object.entries(handlers)) {
      expect(handler, name).toHaveBeenCalledTimes(1)
    }
  })

  it('tabbing away while Enter is still held releases the press', () => {
    const { container } = mount(<Card title="Weg" href="/w" />)
    const { card, action } = parts(container)
    fire(action!, key('keydown', 'Enter'))
    expect(card.hasAttribute('data-pressed')).toBe(true)
    fire(action!, new FocusEvent('focusout', { bubbles: true }))
    expect(card.hasAttribute('data-pressed')).toBe(false)
  })

  it('keyboard: Enter presses a link card, Space does not (Space scrolls the page)', () => {
    const { container } = mount(<Card title="Link" href="/x" />)
    const { card, action } = parts(container)
    fire(action!, key('keydown', ' '))
    expect(card.hasAttribute('data-pressed')).toBe(false)
    fire(action!, key('keydown', 'Enter'))
    expect(card.hasAttribute('data-pressed')).toBe(true)
    fire(action!, key('keyup', 'Enter'))
    expect(card.hasAttribute('data-pressed')).toBe(false)
  })

  it('keyboard: Space and Enter both press a button card', () => {
    const { container } = mount(<Card title="Knopf" onClick={() => {}} />)
    const { card, action } = parts(container)
    fire(action!, key('keydown', ' '))
    expect(card.hasAttribute('data-pressed')).toBe(true)
    fire(action!, key('keyup', ' '))
    fire(action!, key('keydown', 'Enter'))
    expect(card.hasAttribute('data-pressed')).toBe(true)
  })

  it('media: an image keeps its alt, a gradient is decoration, a node is rendered as given', () => {
    const { container, rerender } = mount(<Card title="Bild" media={{ src: '/berg.jpg', alt: 'Berg im Nebel' }} />)
    const img = container.querySelector('.ui-touch-card-media img')!
    expect(img.getAttribute('src')).toBe('/berg.jpg')
    expect(img.getAttribute('alt')).toBe('Berg im Nebel')

    rerender(<Card title="Verlauf" media={{ gradient: 'linear-gradient(red, blue)' }} />)
    const media = container.querySelector<HTMLElement>('.ui-touch-card-media')!
    expect(media.getAttribute('aria-hidden')).toBe('true')
    expect(media.style.background).toContain('linear-gradient')
    expect(container.querySelector('.ui-touch-card-media img')).toBe(null)

    rerender(<Card title="Knoten" media={<span data-testid="eigen">Eigenes</span>} />)
    expect(container.querySelector('.ui-touch-card-media [data-testid="eigen"]')!.textContent).toBe('Eigenes')

    rerender(<Card title="Ohne" />)
    expect(container.querySelector('.ui-touch-card-media')).toBe(null)
  })

  it('feature: the white overlay title always sits on a media layer, even without media', () => {
    const { container } = mount(<Card variant="feature" title="Spiel des Tages" eyebrow="Heute" />)
    const { card } = parts(container)
    expect(card.className).toContain('ui-touch-card--feature')
    const media = card.querySelector('.ui-touch-card-media')!
    const heading = card.querySelector('.ui-touch-card-heading')!
    expect(media).not.toBe(null)
    expect(media.getAttribute('aria-hidden')).toBe('true')
    // Heading comes after the media in the stack, so it paints above it.
    expect(media.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  describe('pointer tilt', () => {
    function hover(card: HTMLElement, pointerType: string, x = 300, y = 50) {
      card.getBoundingClientRect = () => ({ ...RECT, right: 300, bottom: 150, x: 100, y: 50, toJSON() {} })
      fire(card, pointer('pointermove', { pointerType, clientX: x, clientY: y }))
    }
    const tiltX = (card: HTMLElement) => card.style.getPropertyValue('--ui-touch-card-tilt-x')
    const tiltY = (card: HTMLElement) => card.style.getPropertyValue('--ui-touch-card-tilt-y')

    it('a mouse leans an interactive card towards the pointer and it settles flat on leave', () => {
      const { container } = mount(<Card title="Neigen" href="/n" />)
      const { card } = parts(container)
      hover(card, 'mouse') // top-right corner
      expect(tiltX(card)).toBe('-4deg')
      expect(tiltY(card)).toBe('-4deg')
      expect(card.hasAttribute('data-tilting')).toBe(true)
      fire(card, new PointerEvent('pointerout', { bubbles: true, pointerType: 'mouse', relatedTarget: document.body }))
      expect(tiltX(card)).toBe('')
      expect(tiltY(card)).toBe('')
      expect(card.hasAttribute('data-tilting')).toBe(false)
    })

    it('never tilts for touch, under reduced motion, with tilt={false} or on a static card', () => {
      const touch = mount(<Card title="Touch" href="/t" />)
      hover(parts(touch.container).card, 'touch')
      expect(tiltX(parts(touch.container).card)).toBe('')
      touch.unmount()

      const off = mount(<Card title="Aus" href="/a" tilt={false} />)
      hover(parts(off.container).card, 'mouse')
      expect(tiltX(parts(off.container).card)).toBe('')
      off.unmount()

      const still = mount(<Card title="Still" />)
      hover(parts(still.container).card, 'mouse')
      expect(tiltX(parts(still.container).card)).toBe('')
      still.unmount()

      mockReducedMotion(true)
      const calm = mount(<Card title="Ruhig" href="/r" />)
      hover(parts(calm.container).card, 'mouse')
      expect(tiltX(parts(calm.container).card)).toBe('')
      expect(parts(calm.container).card.hasAttribute('data-tilting')).toBe(false)
    })
  })

  describe('CSS', () => {
    const css = readFileSync(join(import.meta.dirname, 'Card.css'), 'utf8')
    /** Innermost rules (selector + declarations), including those nested in @media. */
    const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
      selector: m[1].trim(),
      body: m[2],
    }))

    it('pressing scales to 0.97 and fades the raised-shadow layer instead of animating box-shadow', () => {
      expect(css).toMatch(/\.ui-touch-card--interactive\[data-pressed\]\s*\{[^}]*scale:\s*var\(--ui-touch-card-press-scale\)/)
      expect(css).toMatch(/--ui-touch-card-press-scale:\s*0\.97/)
      expect(css).toMatch(/\.ui-touch-card--interactive\[data-pressed\]::before\s*\{[^}]*opacity:\s*0/)
    })

    it('rests flat: a transform exists only while a mouse tilts the card (crisp text, no 3D layer per card)', () => {
      const transforming = rules.filter((rule) => /(?:^|;)\s*transform:\s*(?!none\b)/.test(rule.body))
      expect(transforming.length).toBeGreaterThan(0)
      for (const rule of transforming) expect(rule.selector).toContain('[data-tilting]')
    })

    it('lifts body controls above the stretched hit area without re-positioning the consumer’s elements', () => {
      const consumer = rules.filter((rule) => /\.ui-touch-card-body\s+[^\s,]/.test(rule.selector))
      expect(consumer.length).toBeGreaterThan(0)
      for (const rule of consumer) expect(rule.body).not.toMatch(/(?:^|;)\s*(?:position|z-index)\s*:/)
    })
  })
})
