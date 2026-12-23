import type { FocusEvent, MouseEvent, ReactElement } from 'react'
import { useEffect, useRef } from 'react'
import { Link, useRouter, type LinkComponentProps } from '@tanstack/react-router'

const HOVER_PRELOAD_DELAY_MS = 50
const FOCUS_PRELOAD_DELAY_MS = 300

export type IntentLinkProps = LinkComponentProps<'a'>

export function IntentLink({
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}: IntentLinkProps): ReactElement {
  const router = useRouter()
  const hoverTimer = useRef<number | null>(null)
  const focusTimer = useRef<number | null>(null)

  function clearHoverTimer(): void {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current)
      hoverTimer.current = null
    }
  }

  function clearFocusTimer(): void {
    if (focusTimer.current !== null) {
      window.clearTimeout(focusTimer.current)
      focusTimer.current = null
    }
  }

  useEffect(() => {
    return () => {
      clearHoverTimer()
      clearFocusTimer()
    }
  }, [])

  function schedulePreload(delayMs: number, timer: typeof hoverTimer): void {
    if (timer.current !== null) return
    timer.current = window.setTimeout(() => {
      timer.current = null
      void router
        .preloadRoute({
          to: props.to,
          params: props.params,
          search: props.search,
          hash: props.hash,
          state: props.state,
          mask: props.mask,
          from: props.from,
        })
        .catch(() => undefined)
    }, delayMs)
  }

  function handleMouseEnter(event: MouseEvent<HTMLAnchorElement>): void {
    onMouseEnter?.(event)
    if (!event.defaultPrevented) schedulePreload(HOVER_PRELOAD_DELAY_MS, hoverTimer)
  }

  function handleMouseLeave(event: MouseEvent<HTMLAnchorElement>): void {
    onMouseLeave?.(event)
    clearHoverTimer()
  }

  function handleFocus(event: FocusEvent<HTMLAnchorElement>): void {
    onFocus?.(event)
    if (!event.defaultPrevented) schedulePreload(FOCUS_PRELOAD_DELAY_MS, focusTimer)
  }

  function handleBlur(event: FocusEvent<HTMLAnchorElement>): void {
    onBlur?.(event)
    clearFocusTimer()
  }

  return (
    <Link
      {...props}
      preload={false}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
    />
  )
}
