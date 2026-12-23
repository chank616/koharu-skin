import { useEffect, useRef } from 'react'
import { emit } from '../event'

export default function useEmitMounted() {
  const emitted = useRef(false)
  useEffect(() => {
    // StrictMode replays effects in development; plugins expect one event per mount.
    if (emitted.current) return
    emitted.current = true
    emit('mounted')
  }, [])
}
