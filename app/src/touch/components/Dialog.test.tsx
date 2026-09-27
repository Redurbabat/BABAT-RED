import { afterEach, describe, expect, it, vi } from 'vitest'
import { ActionSheet } from './ActionSheet'
import { Dialog } from './Dialog'
import { fire, key, render } from '../test/render'

let cleanup: (() => void) | undefined
afterEach(() => {
  cleanup?.()
  cleanup = undefined
  document.body.innerHTML = ''
})

function mount(ui: React.ReactNode) {
  const view = render(ui)
  cleanup = view.unmount
  return view
}

const buttons = () => Array.from(document.querySelectorAll<HTMLButtonElement>('.ui-touch-portal button'))

describe('Dialog', () => {
  it('is a labelled alertdialog with its message as description', () => {
    mount(<Dialog open onOpenChange={() => {}} title="Löschen?" message="Kann nicht rückgängig gemacht werden." actions={[{ label: 'OK' }]} />)
    const dialog = document.querySelector('[role="alertdialog"]')!
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Löschen?')
    expect(document.getElementById(dialog.getAttribute('aria-describedby')!)!.textContent).toContain('rückgängig')
  })

  it('runs the chosen action and asks to close', () => {
    const onSelect = vi.fn()
    const onOpenChange = vi.fn()
    mount(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="Löschen?"
        actions={[{ label: 'Abbrechen', role: 'cancel' }, { label: 'Löschen', role: 'destructive', onSelect }]}
      />,
    )
    buttons()[1].click()
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('Escape runs the cancel action', () => {
    const onCancel = vi.fn()
    const onOpenChange = vi.fn()
    mount(
      <Dialog
        open
        onOpenChange={onOpenChange}
        title="?"
        actions={[{ label: 'Nein', role: 'cancel', onSelect: onCancel }, { label: 'Ja' }]}
      />,
    )
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('without a cancel action Escape does nothing (the alert must be answered)', () => {
    const onOpenChange = vi.fn()
    mount(<Dialog open onOpenChange={onOpenChange} title="Hinweis" actions={[{ label: 'OK' }]} />)
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it('stacks three or more buttons', () => {
    mount(<Dialog open onOpenChange={() => {}} title="?" actions={[{ label: 'A' }, { label: 'B' }, { label: 'C' }]} />)
    expect(document.querySelector('.ui-touch-dialog-buttons--stacked')).not.toBeNull()
  })

  it('stays mounted for the exit animation, then unmounts', () => {
    const view = mount(<Dialog open onOpenChange={() => {}} title="Weg" actions={[{ label: 'OK' }]} />)
    view.rerender(<Dialog open={false} onOpenChange={() => {}} title="Weg" actions={[{ label: 'OK' }]} />)
    const layer = document.querySelector('.ui-touch-dialog-layer')!
    expect(layer.getAttribute('data-state')).toBe('closing')
    const panel = document.querySelector('.ui-touch-dialog')!
    fire(panel, new Event('animationend', { bubbles: true }))
    expect(document.querySelector('.ui-touch-dialog-layer')).toBeNull()
  })
})

describe('ActionSheet', () => {
  it('lists the actions and a separate cancel button', () => {
    mount(<ActionSheet open onOpenChange={() => {}} title="Foto" actions={[{ label: 'Teilen' }, { label: 'Löschen', destructive: true }]} />)
    expect(buttons().map((b) => b.textContent)).toEqual(['Teilen', 'Löschen', 'Abbrechen'])
    expect(document.querySelectorAll('.ui-touch-action-sheet-group')).toHaveLength(2)
    expect(buttons()[1].className).toContain('--destructive')
  })

  it('is labelled by its title, or by the cancel label without a title', () => {
    const view = mount(<ActionSheet open onOpenChange={() => {}} title="Foto" actions={[{ label: 'A' }]} />)
    const dialog = document.querySelector('[role="dialog"]')!
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Foto')
    view.rerender(<ActionSheet open onOpenChange={() => {}} actions={[{ label: 'A' }]} cancelLabel="Schliessen" />)
    expect(document.querySelector('[role="dialog"]')!.getAttribute('aria-label')).toBe('Schliessen')
  })

  it('selecting an action runs it and closes; Escape and the scrim cancel', () => {
    const onSelect = vi.fn()
    const onOpenChange = vi.fn()
    mount(<ActionSheet open onOpenChange={onOpenChange} actions={[{ label: 'Teilen', onSelect }]} />)
    buttons()[0].click()
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
    onOpenChange.mockClear()
    fire(document.activeElement!, key('keydown', 'Escape'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    onOpenChange.mockClear()
    ;(document.querySelector('.ui-touch-action-sheet-scrim') as HTMLElement).click()
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
