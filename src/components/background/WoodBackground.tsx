import type { ReactNode } from 'react'

/** Mesa de madera clara sobre la que reposa el pasaporte. */
export function WoodBackground({ children }: { children: ReactNode }) {
  return (
    <main className="wood-table flex min-h-svh flex-col items-center justify-center gap-10 overflow-hidden p-4">
      {children}
    </main>
  )
}
