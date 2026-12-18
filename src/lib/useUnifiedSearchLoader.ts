import { useEffect, useState } from 'react'

type LoaderState = { key: string; minDurationElapsed: boolean; maxTimeoutElapsed: boolean }

const MIN_VISIBLE_MS = 1800
const MAX_VISIBLE_MS = 8000

/** Keeps the shared Trexifly search overlay visible until both its minimum
 * duration and the section's real readiness signal have completed. */
export function useUnifiedSearchLoader(searchKey: string, isDataReady: boolean, enabled = true) {
  const [state, setState] = useState<LoaderState>(() => ({ key: searchKey, minDurationElapsed: false, maxTimeoutElapsed: false }))

  useEffect(() => {
    if (!enabled) {
      setState({ key: searchKey, minDurationElapsed: true, maxTimeoutElapsed: true })
      return
    }
    setState({ key: searchKey, minDurationElapsed: false, maxTimeoutElapsed: false })
    const minimumTimer = window.setTimeout(() => {
      setState(current => current.key === searchKey ? { ...current, minDurationElapsed: true } : current)
    }, MIN_VISIBLE_MS)
    const maximumTimer = window.setTimeout(() => {
      setState(current => current.key === searchKey ? { ...current, maxTimeoutElapsed: true } : current)
    }, MAX_VISIBLE_MS)
    return () => {
      window.clearTimeout(minimumTimer)
      window.clearTimeout(maximumTimer)
    }
  }, [searchKey, enabled])

  if (!enabled) return false
  if (state.key !== searchKey) return true
  return !(state.maxTimeoutElapsed || (state.minDurationElapsed && isDataReady))
}