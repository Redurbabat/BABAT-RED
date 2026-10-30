import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fire, key, pointer, render } from '../test/render'

const support = vi.hoisted(() => ({ value: false }))
vi.mock('./support', () => ({ supportsRefraction: () => support.value }))

import { GlassBar, GlassButton, GlassSurface } from './Glass'

let cleanup: (() => void) | undefined
const mediaMatches = { transparency: false }

/** Controllable IntersectionObserver / ResizeObserver (happy-dom's never report anything). */
const io = { autoVisible: true, instances: [] as Array<{ cb: IntersectionObserverCallback; targets: Element[] }> }
const ro = { instances: [] as Array<{ cb: ResizeObserverCallback; targets: Element[] }> }
function setVisible(target: Element, isIntersecting: boolean) {
  act(() => {
    for (const o of io.instances) {
      if (o.targets.includes(target)) o.cb([{ target, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver)
    }
  })
}
function resized(target: Element) {
  act(() => {
    for (const o of ro.instances) if (o.targets.includes(target)) o.cb([{ target } as ResizeObserverEntry], {} as ResizeObserver)
  })
}
const size = { width: 200, height: 64 }
const canvasPixels: number[] = []

beforeEach(() => {
  support.value = false
  mediaMatches.transparency = false
  window.matchMedia = ((q: string) => ({
    matches: q.includes('transparency') ? mediaMatches.transparency : false,
    media: q,
    addEventListener() {},
    removeEventListener() {},
  })) as never
  window.requestAnimationFrame = ((cb: FrameRequestCallback) => {
    cb(0)
    return 1
  }) as never
  // happy-dom has no layout and no canvas: give elements a size and a fake 2D context.
  size.width = 200
  size.height = 64
  canvasPixels.length = 0
  Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, get: () => size.width })
  Object.defineProperty(HTMLElement.prototype, 'offsetHeight', { configurable: true, get: () => size.height })
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement) {
    canvasPixels.push(this.width * this.height)
    return { putImageData() {} }
  } as never
  HTMLCanvasElement.prototype.toDataURL = function (this: HTMLCanvasElement) {
    return `data:image/png;base64,${this.width}x${this.height}`
  }
  io.autoVisible = true
  io.instances = []
  ro.instances = []
  window.IntersectionObserver = class {
    targets: Element[] = []
    constructor(public cb: IntersectionObserverCallback) {
      io.instances.push(this)
    }
    observe(target: Element) {
      this.targets.push(target)
      if (io.autoVisible) this.cb([{ target, isIntersecting: true } as IntersectionObserverEntry], this as never)
    }
    unobserve() {}
    disconnect() {
      this.targets = []
    }
  } as never
  window.ResizeObserver = class {
    targets: Element[] = []
    constructor(public cb: ResizeObserverCallback) {
      ro.instances.push(this)
    }
    observe(target: Element) {
      this.targets.push(target)
    }
    unobserve() {}
    disconnect() {
      this.targets = []
    }
  } as never
  globalThis.ImageData = class {
    constructor(
      public data: Uint8ClampedArray,
      public width: number,
      public height: number,
    ) {}
  } as never
})

afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
  vi.useRealTimers()
  vi.restoreAllMocks()
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const surface = () => document.querySelector<HTMLElement>('.ui-touch-glass')!
const filterIdOf = (el: HTMLElement) => /url\(#(.+)\)/.exec(el.style.getPropertyValue('--ui-touch-glass-filter'))?.[1]

describe('GlassSurface', () => {
  it('stays frosted (no filter) where refraction is not supported', () => {
    mount(<GlassSurface>Inhalt</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(false)
    expect(document.querySelector('filter')).toBeNull()
  })

  it('bakes a lens filter and exposes it where supported', () => {
    support.value = true
    mount(<GlassSurface>Inhalt</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(true)
    const id = /url\(#(.+)\)/.exec(surface().style.getPropertyValue('--ui-touch-glass-filter'))?.[1]
    expect(id).toBeTruthy()
    const filter = document.querySelector(`.ui-touch-glass-defs [id="${id}"]`)
    expect(filter?.tagName.toLowerCase()).toBe('filter')
    expect(filter?.querySelector('feDisplacementMap, fedisplacementmap')).not.toBeNull()
    // The optics layer reaches beyond the glass by the padding and is clipped back to it.
    expect(surface().style.getPropertyValue('--ui-touch-glass-pad')).toMatch(/^\d+px$/)
    expect(surface().querySelector('.ui-touch-glass-optics')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('respects reduced transparency and an explicit refract={false}', () => {
    support.value = true
    mediaMatches.transparency = true
    const view = mount(<GlassSurface>A</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(false)
    view.unmount()
    cleanup = undefined
    mediaMatches.transparency = false
    mount(<GlassSurface refract={false}>B</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(false)
  })

  it('removes its filter when it goes away', () => {
    support.value = true
    const view = mount(<GlassSurface>A</GlassSurface>)
    expect(document.querySelectorAll('.ui-touch-glass-defs filter')).toHaveLength(1)
    view.unmount()
    cleanup = undefined
    expect(document.querySelectorAll('.ui-touch-glass-defs filter')).toHaveLength(0)
  })

  it('moves the glare with the pointer when asked to', () => {
    mount(<GlassSurface glare>A</GlassSurface>)
    surface().getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect
    fire(surface(), pointer('pointermove', { clientX: 50, clientY: 75 }))
    expect(surface().style.getPropertyValue('--ui-touch-glass-gx')).toBe('25%')
    expect(surface().style.getPropertyValue('--ui-touch-glass-gy')).toBe('75%')
  })

  it('keeps the caller\'s own pointer handlers when the glare is on (a draggable glass still drags)', () => {
    const onPointerMove = vi.fn()
    const onPointerLeave = vi.fn()
    mount(
      <GlassSurface glare onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
        A
      </GlassSurface>,
    )
    surface().getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 }) as DOMRect
    fire(surface(), pointer('pointermove', { clientX: 100, clientY: 50 }))
    // React derives onPointerLeave from the bubbling native pointerout event.
    fire(surface(), pointer('pointerout', { relatedTarget: null }))
    expect(onPointerMove).toHaveBeenCalledTimes(1)
    expect(onPointerLeave).toHaveBeenCalledTimes(1)
  })

  it('bakes its lens only once it comes near the screen', () => {
    support.value = true
    io.autoVisible = false
    mount(<GlassSurface>A</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(false)
    expect(document.querySelectorAll('.ui-touch-glass-defs filter')).toHaveLength(0)
    setVisible(surface(), true)
    expect(surface().hasAttribute('data-refracting')).toBe(true)
    expect(document.querySelectorAll('.ui-touch-glass-defs filter')).toHaveLength(1)
  })

  it('gives every glass its own filter, even across separate React roots', () => {
    support.value = true
    const first = render(<GlassSurface className="one">A</GlassSurface>)
    const second = render(<GlassSurface className="two">B</GlassSurface>)
    const one = document.querySelector<HTMLElement>('.one')!
    const two = document.querySelector<HTMLElement>('.two')!
    expect(filterIdOf(one)).toBeTruthy()
    expect(filterIdOf(one)).not.toBe(filterIdOf(two))
    first.unmount()
    expect(document.querySelector(`.ui-touch-glass-defs [id="${filterIdOf(two)}"]`)).not.toBeNull()
    second.unmount()
  })

  it('stretches the lens to a new size at once and re-bakes it when resizing settles', () => {
    vi.useFakeTimers()
    support.value = true
    mount(<GlassSurface>A</GlassSurface>)
    const pad = parseFloat(surface().style.getPropertyValue('--ui-touch-glass-pad'))
    const image = () => document.querySelector(`[id="${filterIdOf(surface())}"] feImage, [id="${filterIdOf(surface())}"] feimage`)!
    const firstMap = image().getAttribute('href')
    size.width = 320
    resized(surface())
    // No frame with a filter region that is too small (it would leave a sharp, unrefracted band).
    expect(image().getAttribute('width')).toBe(String(320 + 2 * pad))
    expect(document.querySelector(`[id="${filterIdOf(surface())}"]`)!.getAttribute('width')).toBe(String(320 + 2 * pad))
    act(() => vi.advanceTimersByTime(400))
    expect(image().getAttribute('href')).not.toBe(firstMap)
  })

  it('follows a squircle corner: map and clip take the same superellipse shape', () => {
    support.value = true
    const real = window.getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el: Element) => {
      const style = real(el)
      return new Proxy(style, {
        get(target, prop) {
          if (prop === 'borderTopLeftRadius') return '20px'
          if (prop === 'getPropertyValue') return (name: string) => (name === 'corner-shape' ? 'squircle' : target.getPropertyValue(name))
          const value = Reflect.get(target, prop)
          return typeof value === 'function' ? value.bind(target) : value
        },
      })
    })
    mount(<GlassSurface>A</GlassSurface>)
    expect(surface().style.getPropertyValue('--ui-touch-glass-clip')).toMatch(/^polygon\(/)
  })

  it('keeps the baked map within the pixel budget, however large the glass', () => {
    support.value = true
    size.width = 2400
    size.height = 1400
    mount(<GlassSurface>A</GlassSurface>)
    expect(surface().hasAttribute('data-refracting')).toBe(true)
    expect(canvasPixels.length).toBeGreaterThan(0)
    expect(Math.max(...canvasPixels)).toBeLessThanOrEqual(900_000)
  })
})

describe('GlassButton', () => {
  it('is the kit button in glass, with the press state', () => {
    mount(<GlassButton>Weiter</GlassButton>)
    const button = document.querySelector('button')!
    expect(button.className).toContain('ui-touch-button--glass')
    expect(button.className).toContain('ui-touch-glass-button')
    fire(button, pointer('pointerdown'))
    expect(button.hasAttribute('data-pressed')).toBe(true)
  })

  it('keeps the caller\'s pointer handlers next to its glare', () => {
    const onPointerMove = vi.fn()
    mount(<GlassButton onPointerMove={onPointerMove}>Weiter</GlassButton>)
    fire(document.querySelector('button')!, pointer('pointermove', { clientX: 5, clientY: 5 }))
    expect(onPointerMove).toHaveBeenCalledTimes(1)
  })

  it('stays frosted while disabled (a dimmed button cannot show the lens)', () => {
    support.value = true
    mount(<GlassButton disabled>Weiter</GlassButton>)
    expect(document.querySelector('button')!.hasAttribute('data-refracting')).toBe(false)
  })
})

describe('GlassBar', () => {
  it('is a labelled toolbar and arrow keys move between its buttons', () => {
    mount(
      <GlassBar label="Werkzeuge">
        <button>Eins</button>
        <button>Zwei</button>
        <button>Drei</button>
      </GlassBar>,
    )
    const bar = document.querySelector('[role="toolbar"]')!
    expect(bar.getAttribute('aria-label')).toBe('Werkzeuge')
    const [one, , three] = Array.from(document.querySelectorAll('button'))
    one.focus()
    fire(one, key('keydown', 'ArrowRight'))
    expect(document.activeElement?.textContent).toBe('Zwei')
    fire(document.activeElement!, key('keydown', 'End'))
    expect(document.activeElement).toBe(three)
    fire(three, key('keydown', 'ArrowRight'))
    expect(document.activeElement).toBe(one)
  })

  it('is a single tab stop that follows the focused control (roving tabindex), skipping disabled ones', () => {
    mount(
      <GlassBar label="Werkzeuge">
        <button>Eins</button>
        <button disabled>Aus</button>
        <button>Zwei</button>
      </GlassBar>,
    )
    const [one, off, two] = Array.from(document.querySelectorAll('button'))
    const stops = () => [one, two].map((b) => b.tabIndex)
    expect(stops()).toEqual([0, -1])
    one.focus()
    fire(one, key('keydown', 'ArrowRight'))
    expect(document.activeElement).toBe(two)
    expect(stops()).toEqual([-1, 0])
    expect(off.tabIndex).toBe(-1)
  })
})

describe('Glass.css', () => {
  it('never turns the glass into its own backdrop root (Chromium would then refract only its tint)', () => {
    const css = readFileSync(join(import.meta.dirname, 'Glass.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
    // A blend mode inside the glass forces an isolated group: the optics layer would see nothing behind the glass.
    expect(css).not.toMatch(/mix-blend-mode:\s*(?!normal)/)
  })
})
