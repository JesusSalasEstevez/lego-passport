import { BlankPage } from '../page/BlankPage'
import { Stamp } from './Stamp'
import type { PlacedStamp } from './types'

interface StampedPageProps {
  side: 'left' | 'right'
  stamps?: PlacedStamp[]
}

/** Página en blanco con los sellos que le ha asignado layoutStamps. */
export function StampedPage({ side, stamps = [] }: StampedPageProps) {
  return (
    <BlankPage side={side}>
      {stamps.map(({ stamp, left, top, width, rotate }) => (
        <Stamp
          key={stamp.id}
          stamp={stamp}
          className="absolute"
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, rotate: `${rotate}deg` }}
        />
      ))}
    </BlankPage>
  )
}
