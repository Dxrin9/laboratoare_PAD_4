import { useEffect, useRef, useState } from 'react'
import { loadTracker, persistTracker } from '../services/tracker'
import type { TrackerData } from '../types/tracker'
import { dateKey } from '../utils/dates'

export function useTracker() {
  const [clock, setClock] = useState(() => new Date())
  const today = dateKey(clock)
  const [data, setData] = useState(() => loadTracker(today))
  const currentData = useRef(data)
  const [storageError, setStorageError] = useState(false)

  function updateData(update: (current: TrackerData) => TrackerData) {
    const next = update(currentData.current)
    currentData.current = next
    setData(next)
    try {
      persistTracker(next)
      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }

  useEffect(() => {
    const refresh = () => {
      const now = new Date()
      setClock((previous) => dateKey(previous) === dateKey(now) && previous.getHours() === now.getHours() ? previous : now)
    }
    const timer = window.setInterval(refresh, 30_000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  return { data, updateData, today, hour: clock.getHours(), storageError }
}
