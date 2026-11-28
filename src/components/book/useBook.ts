import { useCallback, useEffect, useState } from 'react'

/** Hojas que pasan solas al abrir el libro (la portada incluida). */
const LEAVES_ON_OPEN = 3

/** Estado del libro: cuántas hojas se han pasado. 0 significa cerrado. */
export function useBook(leafCount: number) {
  const [turned, setTurned] = useState(0)

  const open = useCallback(() => setTurned(Math.min(LEAVES_ON_OPEN, leafCount)), [leafCount])
  const close = useCallback(() => setTurned(0), [])
  const next = useCallback(() => setTurned((t) => Math.min(t + 1, leafCount)), [leafCount])
  const previous = useCallback(() => setTurned((t) => Math.max(t - 1, 0)), [])

  const isOpen = turned > 0

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') (isOpen ? next : open)()
      if (event.key === 'ArrowLeft') previous()
      if (event.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, open, close, next, previous])

  return { turned, isOpen, open, close, next, previous }
}
