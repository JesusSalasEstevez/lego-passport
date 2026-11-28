import { computeCurl, type Curl, type Matrix } from './pageCurl'

/** Profundidad de cada parte de la hoja dentro del libro. */
export interface LeafLayers {
  /** Si la hoja se pasa hacia la izquierda (se tira de la esquina derecha) o al revés. */
  forward: boolean
  /** Apilado en la pila derecha (hoja sin pasar). */
  rightZ: number
  /** Apilado en la pila izquierda (hoja pasada). */
  leftZ: number
  /** Apilado de la parte doblada: por encima de cualquier hoja en reposo. */
  curlZ: number
}

interface FaceParts {
  root: HTMLElement
  clip: HTMLElement
  shade: HTMLElement
}

interface FaceStyle {
  transform: Matrix | null
  clip: Curl['flat'] | null
  z: number
  curled?: boolean
}

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0]
/** Simetría respecto al lomo (x = 0): lleva la hoja de la derecha a la izquierda. */
const MIRROR: Matrix = [-1, 0, 0, 1, 0, 0]
const CURL_SHADOW = 'drop-shadow(0 0 10px rgb(0 0 0 / 0.22))'

const toCss = (m: Matrix) => `matrix(${m.join(', ')})`
const toClipPath = (polygon: Curl['flat']) =>
  `polygon(${polygon.map((p) => `${p.x}px ${p.y}px`).join(', ')})`
/** MIRROR ∘ m: aplica m y después refleja respecto al lomo. */
const mirrored = ([a, b, c, d, e, f]: Matrix): Matrix => [-a, b, -c, d, -e, f]

function face(leaf: HTMLElement, name: 'front' | 'back'): FaceParts {
  const root = leaf.querySelector<HTMLElement>(`[data-curl="${name}"]`)!
  return {
    root,
    clip: root.querySelector<HTMLElement>('[data-curl-clip]')!,
    shade: root.querySelector<HTMLElement>('[data-curl-shade]')!,
  }
}

function hide(face: FaceParts) {
  face.root.style.visibility = 'hidden'
}

function show(face: FaceParts, { transform, clip, z, curled = false }: FaceStyle) {
  const empty = clip !== null && clip.length < 3
  face.root.style.visibility = empty ? 'hidden' : 'visible'
  face.root.style.transform = toCss(transform ?? IDENTITY)
  face.root.style.zIndex = String(z)
  face.root.style.filter = curled ? CURL_SHADOW : ''
  face.clip.style.clipPath = clip ? toClipPath(clip) : ''
  if (!clip) face.shade.style.display = 'none'
}

/** Coloca una capa de sombreado centrada en el pliegue, con su eje x perpendicular a él. */
function placeShade(shade: HTMLElement, curl: Curl, size: number, background: string) {
  Object.assign(shade.style, {
    display: 'block',
    left: `${curl.foldCenter.x - size}px`,
    top: `${curl.foldCenter.y - size}px`,
    width: `${size * 2}px`,
    height: `${size * 2}px`,
    transform: `rotate(${curl.foldAngle}rad)`,
    background,
  })
}

/**
 * Dibuja una hoja (ver Leaf.tsx) con progreso `t`: 0 a la derecha, 1 a la izquierda.
 *
 * Hacia delante se tira de la esquina inferior derecha: el anverso queda plano en la
 * pila derecha y el reverso se dobla. Hacia atrás es el mismo pliegue reflejado en el
 * lomo: se tira de la esquina inferior izquierda, el reverso queda plano a la izquierda
 * y lo que se dobla es el anverso.
 */
export function renderCurl(leaf: HTMLElement, t: number, layers: LeafLayers) {
  const front = face(leaf, 'front')
  const back = face(leaf, 'back')

  if (t <= 0) {
    show(front, { transform: null, clip: null, z: layers.rightZ })
    hide(back)
    return
  }
  if (t >= 1) {
    show(back, { transform: MIRROR, clip: null, z: layers.leftZ })
    hide(front)
    return
  }

  const w = leaf.offsetWidth
  const h = leaf.offsetHeight
  // Hacia atrás el problema es el simétrico: la hoja izquierda avanza 1 - t hacia su lado opuesto
  const curl = computeCurl(layers.forward ? t : 1 - t, w, h)
  if (!curl) return

  const [flat, curled] = layers.forward ? [front, back] : [back, front]
  show(flat, {
    transform: layers.forward ? null : MIRROR,
    clip: curl.flat,
    z: layers.forward ? layers.rightZ : layers.leftZ,
  })
  show(curled, {
    transform: layers.forward ? curl.reflection : mirrored(curl.reflection),
    clip: curl.flap,
    z: layers.curlZ,
    curled: true,
  })

  // La curvatura se nota más a mitad del recorrido y desaparece en reposo
  const bend = Math.sin(Math.PI * t)
  const band = 6 + bend * w * 0.22
  const size = Math.hypot(w, h) * 2

  // Parte plana: se oscurece al acercarse al pliegue, donde la hoja empieza a curvarse
  placeShade(
    flat.shade,
    curl,
    size,
    `linear-gradient(to right, transparent calc(50% - ${band}px), rgb(0 0 0 / ${0.22 * bend}) 50%, transparent 50%)`,
  )
  // Parte doblada: sombra en el pliegue, brillo donde la curva mira a la luz y vuelta al tono normal
  placeShade(
    curled.shade,
    curl,
    size,
    `linear-gradient(to right, transparent 50%, rgb(0 0 0 / ${0.2 * bend}) 50%, rgb(255 255 255 / ${0.25 * bend}) calc(50% + ${band * 0.5}px), rgb(0 0 0 / ${0.06 * bend}) calc(50% + ${band * 1.6}px), transparent calc(50% + ${band * 3}px))`,
  )
}
