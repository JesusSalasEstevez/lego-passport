import type { ReactNode, Ref } from 'react'

interface LeafProps {
  ref: Ref<HTMLDivElement>
  front: ReactNode
  back: ReactNode
}

/**
 * Una cara de la hoja. renderCurl.ts mueve el elemento exterior (transform, z-index,
 * sombra) y recorta el interior (clip-path) según el pliegue.
 */
function Face({ name, mirrored, children }: { name: 'front' | 'back'; mirrored?: boolean; children: ReactNode }) {
  return (
    <div data-curl={name} className="absolute inset-0 origin-top-left">
      <div data-curl-clip className="absolute inset-0">
        <div className={`h-full w-full ${mirrored ? '-scale-x-100' : ''}`}>{children}</div>
        <div data-curl-shade className="pointer-events-none absolute hidden" />
      </div>
    </div>
  )
}

/**
 * Hoja de dos caras que se dobla al tirar de su esquina inferior.
 * Sin z-index propio: cada cara se apila por separado dentro del libro.
 */
export function Leaf({ ref, front, back }: LeafProps) {
  return (
    <div ref={ref} className="absolute inset-0">
      <Face name="front">{front}</Face>
      {/* El reverso se pre-refleja para que, girado al otro lado, se lea al derecho */}
      <Face name="back" mirrored>
        {back}
      </Face>
    </div>
  )
}
