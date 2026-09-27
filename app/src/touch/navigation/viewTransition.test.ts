import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { transitionPage } from './viewTransition'

/** Loose view of document so tests can add / remove the API. */
const doc = document as unknown as { startViewTransition?: unknown }
const root = document.documentElement
/** What the transition pseudo-elements inherit as the clip radius of the sliding scope. */
const clipRadius = () => root.style.getPropertyValue('--ui-touch-vt-clip-radius')

afterEach(() => {
  delete doc.startViewTransition
  delete root.dataset.uiVt
  delete root.dataset.uiVtScope
  root.style.removeProperty('--ui-touch-vt-clip-radius')
})

function mockMotion(reduce: boolean) {
  window.matchMedia = ((q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} })) as never
}

describe('transitionPage', () => {
  it('just runs the update when the browser has no View Transitions', async () => {
    const update = vi.fn()
    await transitionPage(update, 'push')
    expect(update).toHaveBeenCalledTimes(1)
    expect(document.documentElement.dataset.uiVt).toBeUndefined()
  })

  it('marks the direction while the transition runs and clears it afterwards', async () => {
    mockMotion(false)
    let seen: string | undefined
    let finish!: () => void
    doc.startViewTransition = (cb: () => void) => {
      seen = document.documentElement.dataset.uiVt
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>((r) => (finish = r)) }
    }
    const update = vi.fn()
    const done = transitionPage(update, 'pop')
    expect(seen).toBe('pop')
    expect(update).toHaveBeenCalledTimes(1)
    expect(document.documentElement.dataset.uiVt).toBe('pop')
    finish()
    await done
    expect(document.documentElement.dataset.uiVt).toBeUndefined()
  })

  it('cross-fades instead of sliding under reduced motion', async () => {
    mockMotion(true)
    let seen: string | undefined
    doc.startViewTransition = (cb: () => void) => {
      seen = document.documentElement.dataset.uiVt
      cb()
      return { ready: Promise.resolve(), finished: Promise.resolve() }
    }
    await transitionPage(() => {}, 'push')
    expect(seen).toBe('fade')
  })
})

describe('transitionPage with a scope', () => {
  it('slides only the scope element: names it for the transition and marks the root as scoped', async () => {
    mockMotion(false)
    const scope = document.createElement('div')
    let during: { name: string; scoped: string | undefined } | undefined
    let finish!: () => void
    doc.startViewTransition = (cb: () => void) => {
      during = { name: scope.style.getPropertyValue('view-transition-name'), scoped: document.documentElement.dataset.uiVtScope }
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>((r) => (finish = r)) }
    }
    const done = transitionPage(() => {}, 'push', { scope })
    expect(during).toEqual({ name: 'ui-touch-page', scoped: '' })
    finish()
    await done
    // Afterwards nothing is left behind: the name must be free for the next transition.
    expect(scope.style.getPropertyValue('view-transition-name')).toBe('')
    expect(document.documentElement.dataset.uiVtScope).toBeUndefined()
  })

  it('without the API the update still runs and the scope is untouched', async () => {
    const scope = document.createElement('div')
    const update = vi.fn()
    await transitionPage(update, 'pop', { scope })
    expect(update).toHaveBeenCalledTimes(1)
    expect(scope.style.getPropertyValue('view-transition-name')).toBe('')
  })

  it('a second transition while one runs is not blocked by a stale name', async () => {
    mockMotion(false)
    const scope = document.createElement('div')
    const finishers: Array<() => void> = []
    doc.startViewTransition = (cb: () => void) => {
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>((r) => finishers.push(r)) }
    }
    const first = transitionPage(() => {}, 'push', { scope })
    const second = transitionPage(() => {}, 'pop', { scope })
    finishers[0]() // the browser skips the first one when the second starts
    await first
    expect(scope.style.getPropertyValue('view-transition-name')).toBe('ui-touch-page')
    expect(document.documentElement.dataset.uiVt).toBe('pop')
    finishers[1]()
    await second
    expect(scope.style.getPropertyValue('view-transition-name')).toBe('')
    expect(document.documentElement.dataset.uiVt).toBeUndefined()
  })

  it('a takeover by another scope (or the whole page) frees the first scope at once', async () => {
    mockMotion(false)
    const a = document.createElement('div')
    const b = document.createElement('div')
    doc.startViewTransition = (cb: () => void) => {
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>(() => {}) }
    }
    void transitionPage(() => {}, 'push', { scope: a })
    void transitionPage(() => {}, 'push', { scope: b })
    // Two elements with the same name would make the browser skip the transition.
    expect(a.style.getPropertyValue('view-transition-name')).toBe('')
    expect(b.style.getPropertyValue('view-transition-name')).toBe('ui-touch-page')
    void transitionPage(() => {}, 'pop')
    expect(b.style.getPropertyValue('view-transition-name')).toBe('')
    expect(document.documentElement.dataset.uiVtScope).toBeUndefined()
  })

  it('hands the scope corner radius to the transition layer, which inherits from <html>, and takes it back', async () => {
    mockMotion(false)
    const scope = document.createElement('div')
    scope.style.setProperty('--ui-touch-vt-radius', '28px')
    document.body.append(scope)
    let during = ''
    let finish!: () => void
    doc.startViewTransition = (cb: () => void) => {
      during = clipRadius()
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>((r) => (finish = r)) }
    }
    const done = transitionPage(() => {}, 'push', { scope })
    expect(during).toBe('28px')
    finish()
    await done
    expect(clipRadius()).toBe('')
    scope.remove()
  })

  it('without --ui-touch-vt-radius the clip follows the scope own border-radius', async () => {
    mockMotion(false)
    const scope = document.createElement('div')
    scope.style.borderRadius = '12px'
    document.body.append(scope)
    let during = ''
    doc.startViewTransition = (cb: () => void) => {
      during = clipRadius()
      cb()
      return { ready: Promise.resolve(), finished: Promise.resolve() }
    }
    await transitionPage(() => {}, 'pop', { scope })
    expect(during).toBe('12px')
    expect(clipRadius()).toBe('')
    scope.remove()
  })

  it('a whole-page takeover drops the scope clip radius at once', () => {
    mockMotion(false)
    const scope = document.createElement('div')
    scope.style.setProperty('--ui-touch-vt-radius', '20px')
    document.body.append(scope)
    doc.startViewTransition = (cb: () => void) => {
      cb()
      return { ready: Promise.resolve(), finished: new Promise<void>(() => {}) }
    }
    void transitionPage(() => {}, 'push', { scope })
    expect(clipRadius()).toBe('20px')
    void transitionPage(() => {}, 'pop')
    expect(clipRadius()).toBe('')
    scope.remove()
  })
})

describe('viewTransition.css', () => {
  const css = readFileSync(join(import.meta.dirname, 'viewTransition.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

  /** The body of the first `@media (<query>) { … }` block. */
  function mediaBlock(query: string) {
    const start = css.indexOf(`@media (${query})`)
    if (start === -1) return ''
    let depth = 0
    for (let i = css.indexOf('{', start); i < css.length; i += 1) {
      if (css[i] === '{') depth += 1
      if (css[i] === '}' && --depth === 0) return css.slice(start, i + 1)
    }
    return ''
  }

  it('under reduced motion nothing slides and the browser cross-fade stays intact', () => {
    // Every animation that uses one of the kit keyframes only applies without a reduced-motion preference;
    // under `reduce` the browser's own fade (old out, new in) runs — the old page is never faded in.
    const sliding = mediaBlock('prefers-reduced-motion: no-preference')
    expect(sliding).toMatch(/animation:\s*ui-touch-vt-push-in/)
    const elsewhere = css.replace(sliding, '')
    expect(elsewhere.match(/animation(-name)?:[^;}]*ui-touch-vt-[\w-]+/g) ?? []).toEqual([])
  })
})
