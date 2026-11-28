import type { ReactNode } from 'react'

interface BlankPageProps {
  side: 'left' | 'right'
  children?: ReactNode
}

/** Página en blanco. `side` indica en qué lado del libro abierto se ve. */
export function BlankPage({ side, children }: BlankPageProps) {
  const shape =
    side === 'left'
      ? 'rounded-l-[5%] bg-linear-to-l'
      : 'rounded-r-[5%] bg-linear-to-r'

  return (
    <div
      className={`relative h-full w-full overflow-hidden border border-stone-200 from-stone-200 via-white via-12% to-white ${shape}`}
    >
      {children}
    </div>
  )
}
