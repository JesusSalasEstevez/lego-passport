import type { CSSProperties } from 'react'
import { inkColor } from './inks'
import type { StampData } from './types'

interface StampProps {
  stamp: StampData
  className?: string
  style?: CSSProperties
}

/**
 * Un sello de tinta. Su SVG se usa como máscara rellena con el color de la tinta,
 * así cualquier dibujo de un solo color sirve y la tinta se cambia desde el catálogo.
 */
export function Stamp({ stamp, className = '', style }: StampProps) {
  return (
    <div
      role="img"
      aria-label={stamp.label}
      className={`stamp ${className}`}
      style={
        {
          '--stamp-art': `url("${stamp.art}")`,
          color: inkColor(stamp.ink),
          aspectRatio: stamp.aspect,
          ...style,
        } as CSSProperties
      }
    />
  )
}
