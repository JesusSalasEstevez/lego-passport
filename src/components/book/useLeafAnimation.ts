import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { renderCurl } from './renderCurl'

const TURN_SECONDS = 1.1
const STAGGER_SECONDS = 0.22

interface LeafState {
  /** Progreso: 0 a la derecha, 1 a la izquierda. */
  t: number
  /** Esquina de la que se tira, fijada al salir del reposo (si se invierte a medias, se mantiene). */
  forward: boolean
  /** Orden en que empezó a moverse: la hoja que arrancó la última se dibuja encima. */
  started: number
}

/**
 * Pasa con GSAP las hojas hasta que las `turned` primeras queden a la izquierda,
 * y desplaza el libro con la portada para que el lomo quede centrado al abrirlo.
 */
export function useLeafAnimation(turned: number) {
  const book = useRef<HTMLDivElement>(null)
  const leaves = useRef<(HTMLDivElement | null)[]>([])
  const states = useRef<LeafState[]>([])
  const starts = useRef(0)
  const previous = useRef(turned)

  const draw = (index: number) => {
    const leaf = leaves.current[index]
    const state = states.current[index]
    if (!leaf || !state) return

    const total = leaves.current.length

    // Solo se pintan las hojas en movimiento y la de arriba de cada pila: el resto
    // queda tapado, y no pintarlo aligera cada fotograma (las páginas llevan sellos)
    const all = states.current
    const rightTop = all.findIndex((s) => s.t <= 0)
    const leftTop = all.findLastIndex((s) => s.t >= 1)
    leaves.current.forEach((element, i) => {
      const s = all[i]
      if (!element || !s) return
      const visible = (s.t > 0 && s.t < 1) || i === rightTop || i === leftTop
      element.style.display = visible ? '' : 'none'
    })

    renderCurl(leaf, state.t, {
      forward: state.forward,
      rightZ: total - index,
      leftZ: index + 1,
      curlZ: total + 1 + state.started,
    })

    // Cerrado, el libro está centrado; abierto, se desplaza media hoja a la derecha
    if (index === 0 && book.current) book.current.style.transform = `translateX(${state.t * 50}%)`
  }

  useLayoutEffect(() => {
    const from = previous.current
    previous.current = turned
    const forward = turned >= from
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    leaves.current.forEach((_, index) => {
      const state = (states.current[index] ??= { t: index < turned ? 1 : 0, forward: true, started: 0 })
      const target = index < turned ? 1 : 0
      const running = gsap.getTweensOf(state)[0]

      // Ya está, o va, donde tiene que estar: no se reinicia su animación
      if ((running ? running.vars.t : state.t) === target) {
        draw(index)
        return
      }

      const order = forward ? index - from : from - 1 - index
      gsap.to(state, {
        t: target,
        duration: instant ? 0 : TURN_SECONDS,
        delay: instant ? 0 : Math.max(0, order) * STAGGER_SECONDS,
        ease: 'power1.inOut',
        overwrite: true,
        onStart: () => {
          if (state.t <= 0) state.forward = true
          else if (state.t >= 1) state.forward = false
          state.started = ++starts.current
        },
        onUpdate: () => draw(index),
        onComplete: () => draw(index),
      })
    })
  }, [turned])

  // El pliegue se calcula en píxeles: hay que redibujar si cambia el tamaño
  useEffect(() => {
    const redraw = () => leaves.current.forEach((_, index) => draw(index))
    window.addEventListener('resize', redraw)
    return () => window.removeEventListener('resize', redraw)
  }, [])

  return { book, leaves }
}
