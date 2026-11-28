/**
 * Geometría del pliegue de una hoja de la que se tira por la esquina inferior.
 *
 * Coordenadas de la hoja en píxeles: el lomo es el borde x = 0 y la hoja ocupa
 * [0, w] × [0, h]. La esquina inferior libre parte de (w, h) y recorre un arco
 * hasta (-w, h). El pliegue es la mediatriz entre la posición original de la
 * esquina y la actual: lo que queda a un lado sigue plano y lo del otro se
 * refleja sobre esa línea, mostrando el reverso de la hoja.
 */

/** Transformación afín [a, b, c, d, e, f], con el mismo orden que `matrix()` en CSS. */
export type Matrix = [number, number, number, number, number, number]

interface Point {
  x: number
  y: number
}

export interface Curl {
  /** Parte de la hoja que sigue sin doblar, en coordenadas de la hoja. */
  flat: Point[]
  /** Parte doblada, antes de reflejarla sobre el pliegue. */
  flap: Point[]
  /** Reflexión sobre el pliegue: coeficientes [a, b, c, d, e, f] de `matrix()` en CSS. */
  reflection: Matrix
  /** Punto medio del pliegue. */
  foldCenter: Point
  /** Dirección (radianes) perpendicular al pliegue, hacia la parte doblada. */
  foldAngle: number
}

/** Cuánto se levanta la esquina en mitad del recorrido, en proporción a la altura. */
const LIFT = 0.3

/** Recorta un polígono convexo con el semiplano (p - origin) · normal ≤ 0 (o ≥ 0). */
function clipPolygon(polygon: Point[], origin: Point, normal: Point, keepPositive: boolean) {
  const side = (p: Point) => {
    const s = (p.x - origin.x) * normal.x + (p.y - origin.y) * normal.y
    return keepPositive ? -s : s
  }
  const result: Point[] = []

  polygon.forEach((current, index) => {
    const prev = polygon[(index + polygon.length - 1) % polygon.length]
    const sc = side(current)
    const sp = side(prev)
    const cross = () => {
      const k = sp / (sp - sc)
      result.push({ x: prev.x + (current.x - prev.x) * k, y: prev.y + (current.y - prev.y) * k })
    }

    if (sc <= 0) {
      if (sp > 0) cross()
      result.push(current)
    } else if (sp <= 0) {
      cross()
    }
  })

  return result
}

/**
 * Calcula el pliegue para un progreso `t` entre 0 (hoja plana a la derecha) y
 * 1 (hoja pasada a la izquierda). Devuelve `null` si la hoja está en reposo a la derecha.
 *
 * Mientras la elevación sea menor que el ancho, el pliegue nunca cruza el lomo:
 * la hoja siempre sigue cosida.
 */
export function computeCurl(t: number, w: number, h: number): Curl | null {
  const lift = Math.min(h * LIFT, w * 0.9)
  const corner = { x: w, y: h }
  const pulled = { x: w * Math.cos(Math.PI * t), y: h - lift * Math.sin(Math.PI * t) }

  const dx = corner.x - pulled.x
  const dy = corner.y - pulled.y
  const length = Math.hypot(dx, dy)
  if (length < 0.5) return null

  const normal = { x: dx / length, y: dy / length }
  const foldCenter = { x: (corner.x + pulled.x) / 2, y: (corner.y + pulled.y) / 2 }
  const page = [
    { x: 0, y: 0 },
    { x: w, y: 0 },
    { x: w, y: h },
    { x: 0, y: h },
  ]

  const d = 2 * (foldCenter.x * normal.x + foldCenter.y * normal.y)
  const nxy = -2 * normal.x * normal.y
  const reflection: Matrix = [1 - 2 * normal.x ** 2, nxy, nxy, 1 - 2 * normal.y ** 2, d * normal.x, d * normal.y]

  return {
    flat: clipPolygon(page, foldCenter, normal, false),
    flap: clipPolygon(page, foldCenter, normal, true),
    reflection,
    foldCenter,
    foldAngle: Math.atan2(normal.y, normal.x),
  }
}
