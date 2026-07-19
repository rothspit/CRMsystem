'use client'

import { useEffect, useRef } from 'react'

/**
 * Runs `fn` on an interval only while the document is visible.
 * Cuts chat polling load when tabs are backgrounded.
 */
export function useVisibleInterval(fn: () => void, ms: number, enabled = true) {
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    if (!enabled) return

    let timer: ReturnType<typeof setInterval> | null = null

    const tick = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
      fnRef.current()
    }

    const start = () => {
      if (timer) return
      timer = setInterval(tick, ms)
    }

    const stop = () => {
      if (!timer) return
      clearInterval(timer)
      timer = null
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick()
        start()
      } else {
        stop()
      }
    }

    if (typeof document === 'undefined' || document.visibilityState === 'visible') {
      start()
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stop()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [ms, enabled])
}
