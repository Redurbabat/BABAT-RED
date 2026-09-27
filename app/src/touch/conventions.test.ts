// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Validator for the repository CSS rules (CLAUDE.md / AGENTS.md) applied to
 * every stylesheet of the Touch kit:
 *  - classes and keyframes are namespaced `ui-touch-`, custom properties `--ui-`
 *  - no generic global selectors
 *  - no `transition: all`; transitions only on cheap properties
 *  - keyframes only move with transform / opacity, and never take their easing from var()
 *  - every file that animates has a prefers-reduced-motion block
 */

const KIT_DIR = join(import.meta.dirname)

const TRANSITION_OK = new Set([
  'transform',
  'translate',
  'scale',
  'rotate',
  'opacity',
  'color',
  'background-color',
  'border-color',
  'outline-color',
  'fill',
  'stroke',
  'visibility',
  'overlay',
  'display',
])
const KEYFRAME_OK = new Set(['transform', 'translate', 'scale', 'rotate', 'opacity', 'visibility', 'animation-timing-function'])

interface Rule {
  prelude: string
  declarations: Array<[string, string]>
  children: Rule[]
}

function stripComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Tiny recursive CSS parser: enough structure for convention checks. */
function parse(css: string): Rule[] {
  let i = 0
  const readBlock = (): Rule[] & { decls?: Array<[string, string]> } => {
    const rules: Rule[] & { decls?: Array<[string, string]> } = []
    const decls: Array<[string, string]> = []
    let buffer = ''
    while (i < css.length) {
      const ch = css[i]
      if (ch === '"' || ch === "'") {
        // Strings are opaque: braces or semicolons inside must not end a block.
        const end = css.indexOf(ch, i + 1)
        const stop = end === -1 ? css.length : end + 1
        buffer += css.slice(i, stop)
        i = stop
        continue
      }
      if (css.startsWith('url(', i)) {
        const end = css.indexOf(')', i)
        const stop = end === -1 ? css.length : end + 1
        buffer += css.slice(i, stop)
        i = stop
        continue
      }
      if (ch === '{') {
        i += 1
        const inner = readBlock()
        rules.push({ prelude: buffer.trim(), declarations: inner.decls ?? [], children: [...inner] })
        buffer = ''
      } else if (ch === '}') {
        i += 1
        if (buffer.trim()) pushDecl(decls, buffer)
        rules.decls = decls
        return rules
      } else if (ch === ';') {
        i += 1
        if (buffer.trim()) pushDecl(decls, buffer)
        buffer = ''
      } else {
        buffer += ch
        i += 1
      }
    }
    rules.decls = decls
    return rules
  }
  const pushDecl = (decls: Array<[string, string]>, text: string) => {
    const colon = text.indexOf(':')
    if (colon === -1) return
    decls.push([text.slice(0, colon).trim(), text.slice(colon + 1).trim()])
  }
  return [...readBlock()]
}

/** Durations, easings and transition keywords — everything in a transition item that is not the property. */
function isTimingToken(token: string) {
  return (
    /^-?[\d.]+m?s$/.test(token) ||
    /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end|allow-discrete|normal)$/.test(token) ||
    /^(cubic-bezier|steps|linear|var|calc)\(/.test(token)
  )
}

function splitTopLevel(value: string, separator = ',') {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const ch of value) {
    if (ch === '(') depth += 1
    if (ch === ')') depth -= 1
    if (ch === separator && depth === 0) {
      parts.push(current.trim())
      current = ''
    } else current += ch
  }
  if (current.trim()) parts.push(current.trim())
  return parts
}

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry): string[] => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return cssFiles(path)
    return entry.name.endsWith('.css') ? [path] : []
  })
}

const KIT_TOKEN = /\.ui-touch-|\[data-ui-/

/** Removes the arguments of :not()/:is()/:where()/:has() so tokens inside them do not count. */
function withoutFunctionalPseudos(compound: string) {
  let out = ''
  let depth = 0
  for (const ch of compound) {
    if (ch === '(') depth += 1
    if (depth === 0) out += ch
    if (ch === ')') depth -= 1
  }
  return out
}

/**
 * A selector is scoped when its subject (last compound) carries a kit class /
 * data-ui attribute, or when its first compound does and it only descends
 * from there (descendant / child combinators). A bare :root is allowed for tokens.
 */
function isScoped(selector: string) {
  if (selector.trim() === ':root') return true
  const parts = splitTopLevel(selector.replace(/\s*([>+~])\s*/g, ' $1 '), ' ').filter(Boolean)
  const compounds = parts.filter((p) => !['>', '+', '~'].includes(p))
  const combinators = parts.filter((p) => ['>', '+', '~'].includes(p))
  const subject = withoutFunctionalPseudos(compounds[compounds.length - 1] ?? '')
  if (KIT_TOKEN.test(subject)) return true
  const first = withoutFunctionalPseudos(compounds[0] ?? '')
  return KIT_TOKEN.test(first) && combinators.every((c) => c === '>')
}

function check(css: string): string[] {
  const problems: string[] = []
  const source = stripComments(css)
  let animates = false
  let hasReduceBlock = false

  const visit = (rules: Rule[], context: 'top' | 'keyframes' | 'nested') => {
    for (const rule of rules) {
      const prelude = rule.prelude
      if (prelude.startsWith('@keyframes')) {
        animates = true
        const name = prelude.replace('@keyframes', '').trim()
        if (!name.startsWith('ui-touch-')) problems.push(`keyframes "${name}" must start with ui-touch-`)
        visit(rule.children, 'keyframes')
        continue
      }
      if (prelude.startsWith('@property')) {
        const name = prelude.replace('@property', '').trim()
        if (!name.startsWith('--ui-')) problems.push(`@property "${name}" must start with --ui-`)
        continue
      }
      if (prelude.startsWith('@')) {
        if (/^@media\b(?!.*\bnot\b).*prefers-reduced-motion:\s*reduce/.test(prelude) && rule.children.length > 0) {
          hasReduceBlock = true
        }
        visit(rule.children, context)
        checkDeclarations(rule.declarations, context)
        continue
      }
      if (context === 'keyframes') {
        for (const [prop, value] of rule.declarations) {
          if (!KEYFRAME_OK.has(prop)) problems.push(`keyframe step "${prelude}" animates "${prop}" (only transform/opacity)`)
          // Browsers ignore var() easings inside @keyframes and silently use `ease`: set the spring on the element's animation.
          if (prop === 'animation-timing-function' && value.includes('var(')) {
            problems.push(`keyframe step "${prelude}" takes its easing from var() (ignored inside @keyframes)`)
          }
        }
        continue
      }
      const selectorText = prelude.replace(/(["'])(?:(?!\1).)*\1/g, '""')
      for (const selector of splitTopLevel(selectorText)) {
        if (context === 'top' && !isScoped(selector)) {
          problems.push(`selector "${selector}" is not scoped to the kit`)
        }
        for (const match of selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) {
          if (!match[1].startsWith('ui-touch-')) problems.push(`class ".${match[1]}" must start with ui-touch-`)
        }
      }
      checkDeclarations(rule.declarations, context)
      visit(rule.children, 'nested')
    }
  }

  const checkDeclarations = (declarations: Array<[string, string]>, _context: string) => {
    for (const [prop, value] of declarations) {
      if (prop.startsWith('--') && !prop.startsWith('--ui-')) problems.push(`custom property "${prop}" must start with --ui-`)
      if (prop === 'animation' || prop === 'animation-name') animates = true
      if (prop === 'transition') {
        animates = true
        for (const item of splitTopLevel(value)) {
          const property = splitTopLevel(item, ' ').find((token) => !isTimingToken(token)) ?? 'all'
          if (property === 'none') continue
          if (!TRANSITION_OK.has(property)) problems.push(`transition on "${property}" (value "${item}")`)
        }
      }
      if (prop === 'transition-property') {
        animates = true
        for (const property of splitTopLevel(value)) {
          if (!TRANSITION_OK.has(property) && property !== 'none') problems.push(`transition-property "${property}"`)
        }
      }
    }
  }

  visit(parse(source), 'top')
  if (animates && !hasReduceBlock) {
    problems.push('animates but has no @media (prefers-reduced-motion: reduce) block')
  }
  return problems
}

describe('Touch kit CSS conventions', () => {
  const files = cssFiles(KIT_DIR)

  it('finds the kit stylesheets', () => {
    expect(files.length).toBeGreaterThan(0)
  })

  for (const file of files) {
    it(relative(KIT_DIR, file), () => {
      expect(check(readFileSync(file, 'utf8'))).toEqual([])
    })
  }
})

describe('the convention checker itself', () => {
  const tmp = check

  it('flags unscoped classes, generic selectors, transition: all and missing reduced motion', () => {
    const problems = tmp(`
      button { color: red; }
      .card { transition: all .2s; }
      @keyframes pulse { to { width: 10px; } }
      .ui-touch-x { --brand: red; transition: width 1s; }
    `)
    expect(problems).toEqual(
      expect.arrayContaining([
        'selector "button" is not scoped to the kit',
        'class ".card" must start with ui-touch-',
        'transition on "all" (value "all .2s")',
        'keyframes "pulse" must start with ui-touch-',
        'keyframe step "to" animates "width" (only transform/opacity)',
        'custom property "--brand" must start with --ui-',
        'transition on "width" (value "width 1s")',
        'animates but has no @media (prefers-reduced-motion: reduce) block',
      ]),
    )
  })

  it('keeps checking after braces inside strings and urls', () => {
    const problems = tmp(`
      .ui-touch-x::after { content: "}"; background: url("a{b}.svg"); }
      button { color: red; }
    `)
    expect(problems).toContain('selector "button" is not scoped to the kit')
  })

  it('judges the selector subject, not any substring', () => {
    for (const selector of ['button:not(.ui-touch-x)', ':root button', ':is(.ui-touch-x, button)', '.ui-touch-root ~ *', 'body:has(.ui-touch-root)']) {
      expect(tmp(`${selector} { color: red; }`)).toContain(`selector "${selector}" is not scoped to the kit`)
    }
    expect(tmp('.ui-touch-list > li span { color: red; } .ui-touch-a + .ui-touch-b { color: red; }')).toEqual([])
  })

  it('rejects unscoped @property names and motion on box-shadow / border-radius', () => {
    const problems = tmp(`
      @property --brand { syntax: '<number>'; inherits: false; initial-value: 0; }
      .ui-touch-x { transition: box-shadow 1s, border-radius 1s; }
      @media (prefers-reduced-motion: reduce) { .ui-touch-x { transition: none; } }
    `)
    expect(problems).toEqual(
      expect.arrayContaining([
        '@property "--brand" must start with --ui-',
        'transition on "box-shadow" (value "box-shadow 1s")',
        'transition on "border-radius" (value "border-radius 1s")',
      ]),
    )
  })

  it('finds the property in any token order and needs a real reduced-motion block', () => {
    expect(tmp('.ui-touch-x { transition: 200ms var(--ui-ease-standard) opacity; } @media (prefers-reduced-motion: reduce) { .ui-touch-x { transition: none; } }')).toEqual([])
    expect(tmp('.ui-touch-x { transition: transform 1s; } @media (prefers-reduced-motion: reduce) {}')).toContain(
      'animates but has no @media (prefers-reduced-motion: reduce) block',
    )
  })

  it('rejects a spring easing taken from var() inside @keyframes (the browser falls back to ease)', () => {
    expect(
      tmp(`
        @keyframes ui-touch-pop { from { transform: scale(1.2); animation-timing-function: var(--ui-spring-bouncy); } }
        @media (prefers-reduced-motion: reduce) { .ui-touch-x { animation: none; } }
      `),
    ).toContain('keyframe step "from" takes its easing from var() (ignored inside @keyframes)')
  })

  it('accepts a well-formed kit stylesheet', () => {
    expect(
      tmp(`
        .ui-touch-x { transition: transform 200ms var(--ui-ease-standard), opacity 120ms; }
        .ui-touch-x[data-open] > span { transform: scale(1.1); }
        @keyframes ui-touch-pop { 50% { transform: scale(1.2); opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .ui-touch-x { transition: opacity 120ms; } }
      `),
    ).toEqual([])
  })
})
