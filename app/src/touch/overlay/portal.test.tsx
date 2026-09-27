import { afterEach, describe, expect, it } from 'vitest'
import { StrictMode } from 'react'
import { Dialog } from '../components/Dialog'
import { render } from '../test/render'
import { Portal } from './Portal'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

describe('Portal', () => {
  it('never detaches its layer while mounted, also under React StrictMode (a detached dialog loses focus to <body>)', async () => {
    const removed: Node[] = []
    const observer = new MutationObserver((records) => {
      for (const record of records) removed.push(...Array.from(record.removedNodes))
    })
    observer.observe(document.body, { childList: true })
    const view = render(
      <StrictMode>
        <Dialog open onOpenChange={() => {}} title="Löschen?" actions={[{ label: 'Abbrechen', role: 'cancel' }, { label: 'Löschen', role: 'destructive' }]} />
      </StrictMode>,
    )
    cleanup = view.unmount
    await Promise.resolve() // deferred work and mutation records
    observer.disconnect()
    expect(removed.filter((node) => node instanceof HTMLElement && node.classList.contains('ui-touch-portal'))).toHaveLength(0)
    const dialog = document.querySelector('[role="alertdialog"]')!
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('removes its layer when it unmounts, also under StrictMode', async () => {
    const view = render(
      <StrictMode>
        <Portal>
          <p>Ebene</p>
        </Portal>
      </StrictMode>,
    )
    expect(document.querySelectorAll('.ui-touch-portal')).toHaveLength(1)
    view.unmount()
    await Promise.resolve()
    expect(document.querySelectorAll('.ui-touch-portal')).toHaveLength(0)
  })

  it('moves its layer when the container changes', async () => {
    const a = document.body.appendChild(document.createElement('div'))
    const b = document.body.appendChild(document.createElement('div'))
    const view = render(<Portal container={a}>x</Portal>)
    cleanup = view.unmount
    expect(a.querySelector('.ui-touch-portal')).not.toBeNull()
    view.rerender(<Portal container={b}>x</Portal>)
    await Promise.resolve()
    expect(a.querySelector('.ui-touch-portal')).toBeNull()
    expect(b.querySelector('.ui-touch-portal')).not.toBeNull()
  })

  it('a layer in <body> follows the system theme — it sits outside .ui-touch-root, so it must carry the theme itself', () => {
    document.body.appendChild(document.createElement('div')).className = 'ui-touch-root'
    const view = render(<Portal>x</Portal>)
    cleanup = view.unmount
    expect(document.querySelector('body > .ui-touch-portal')?.getAttribute('data-ui-theme')).toBe('system')
  })

  it("a layer in <body> takes over the theme the page's kit root forces", () => {
    const page = document.body.appendChild(document.createElement('main'))
    page.dataset.uiTheme = 'dark'
    page.appendChild(document.createElement('div')).className = 'ui-touch-root'
    const view = render(<Portal>x</Portal>)
    cleanup = view.unmount
    expect(document.querySelector('body > .ui-touch-portal')?.getAttribute('data-ui-theme')).toBe('dark')
  })

  it('a layer in a container inherits the theme from there', () => {
    const box = document.body.appendChild(document.createElement('div'))
    box.dataset.uiTheme = 'light'
    const view = render(<Portal container={box}>x</Portal>)
    cleanup = view.unmount
    expect(box.querySelector('.ui-touch-portal')?.hasAttribute('data-ui-theme')).toBe(false)
  })

  it('with several kit roots, a layer in <body> takes the theme of the one holding the focus', () => {
    const roots = (['dark', 'light'] as const).map((theme) => {
      const root = document.body.appendChild(document.createElement('div'))
      root.className = 'ui-touch-root'
      root.dataset.uiTheme = theme
      return root.appendChild(document.createElement('button'))
    })
    roots[1].focus()
    const view = render(<Portal>x</Portal>)
    cleanup = view.unmount
    expect(document.querySelector('body > .ui-touch-portal')?.getAttribute('data-ui-theme')).toBe('light')
  })
})
