import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { lockAxis, slopFor } from '../gesture/axisLock'
import { PULL_HOLD, PULL_THRESHOLD, pullOffset } from '../gesture/pull'
import { ActivityIndicator } from './ActivityIndicator'
import { cx } from '../internal/cx'
import './PullToRefresh.css'

export interface PullToRefreshProps {
  /** Runs when a pull is released past the threshold; the spinner stays until it settles. */
  onRefresh: () => Promise<unknown> | void
  children: ReactNode
  /** Accessible name of the scroll area. */
  label?: string
  refreshingText?: string
  doneText?: string
  className?: string
}

type Phase = 'idle' | 'pulling' | 'armed' | 'refreshing' | 'settling'


/**
 * Scroll area that refreshes when pulled down from the top.
 * The content follows the finger with a soft rubber band; the spinner's
 * spokes appear one by one, it spins once the pull is past the
 * threshold, the content rests on the spinner while `onRefresh` runs,
 * then springs back. Refresh state is announced to screen readers.
 */
export function PullToRefresh({
  onRefresh,
  children,
  label = 'Inhalt',
  refreshingText = 'Wird aktualisiert',
  doneText = 'Aktualisiert',
  className,
}: PullToRefreshProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [offset, setOffset] = useState(0)
  const [announcement, setAnnouncement] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<{ x: number; y: number; axis: 'x' | 'y' | null } | null>(null)
  const phaseRef = useRef<Phase>('idle')
  phaseRef.current = phase

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || phase === 'refreshing') return
    if ((scrollRef.current?.scrollTop ?? 0) > 0) return
    gesture.current = { x: event.clientX, y: event.clientY, axis: null }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const g = gesture.current
    if (!g) return
    const dy = event.clientY - g.y
    if (g.axis === null) {
      g.axis = lockAxis(event.clientX - g.x, dy, slopFor(event.pointerType))
      if (g.axis === 'x' || (g.axis === 'y' && dy < 0)) {
        gesture.current = null // sideways, or scrolling down the content
        return
      }
      if (g.axis === null) return
      g.y = event.clientY
      event.currentTarget.setPointerCapture?.(event.pointerId)
      window.getSelection()?.removeAllRanges() // a mouse drag must not leave text selected
    }
    const next = pullOffset(event.clientY - g.y)
    setOffset(next)
    setPhase(next >= PULL_THRESHOLD ? 'armed' : 'pulling')
  }

  const onPointerEnd = async () => {
    const g = gesture.current
    gesture.current = null
    if (!g || g.axis !== 'y') return
    if (phaseRef.current !== 'armed') {
      setPhase('settling')
      setOffset(0)
      return
    }
    setPhase('refreshing')
    setOffset(PULL_HOLD)
    setAnnouncement(refreshingText)
    try {
      await onRefresh()
    } finally {
      setPhase('settling')
      setOffset(0)
      setAnnouncement(doneText)
    }
  }

  // While pulling, stop the browser from scrolling / bouncing the page instead.
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const onTouchMove = (e: TouchEvent) => {
      if ((phaseRef.current === 'pulling' || phaseRef.current === 'armed') && e.cancelable) e.preventDefault()
    }
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    return () => el.removeEventListener('touchmove', onTouchMove)
  }, [])

  const progress = Math.min(1, offset / PULL_THRESHOLD)
  const spinning = phase === 'armed' || phase === 'refreshing'

  return (
    <div
      ref={scrollRef}
      className={cx('ui-touch-ptr', className)}
      role="region"
      aria-label={label}
      aria-busy={phase === 'refreshing' || undefined}
      data-phase={phase}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <div className="ui-touch-ptr-indicator" aria-hidden="true" style={{ opacity: Math.min(1, progress * 1.5) }}>
        <ActivityIndicator
          className="ui-touch-ptr-spinner"
          label=""
          progress={spinning ? undefined : progress}
        />
      </div>
      <div
        className="ui-touch-ptr-content"
        data-tracking={phase === 'pulling' || phase === 'armed' || undefined}
        style={{ transform: `translateY(${offset}px)` }}
        onTransitionEnd={() => {
          if (phaseRef.current === 'settling') setPhase('idle')
        }}
      >
        {children}
      </div>
      <span className="ui-touch-visually-hidden" aria-live="polite">
        {announcement}
      </span>
    </div>
  )
}
