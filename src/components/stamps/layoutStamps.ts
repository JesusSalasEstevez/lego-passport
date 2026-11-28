import type { PlacedStamp, StampData } from './types'

/** Proporción de la página (88 × 125 mm), la misma que `.book` en index.css. */
const PAGE_HEIGHT = 125 / 88
/** Margen y separación entre sellos, en proporción al ancho de la página. */
const MARGIN = 0.06
const GAP = 0.025
const INNER_WIDTH = 1 - 2 * MARGIN
const INNER_HEIGHT = PAGE_HEIGHT - 2 * MARGIN
/** Cuánto puede encogerse una página llena antes de pasar sellos a la siguiente. */
const MIN_SCALE = 0.8
/** Giro máximo, en grados, para que no parezcan alineados a máquina. */
const MAX_TILT = 5

interface Item {
  stamp: StampData
  width: number
  height: number
}

interface Row {
  items: Item[]
  width: number
  height: number
}

/** Estantes de una página: filas de sellos de izquierda a derecha y de arriba abajo. */
class Shelves {
  rows: Row[] = []

  private usedHeight(except?: Row) {
    return this.rows.reduce((sum, row) => sum + (row === except ? 0 : row.height), 0) + GAP * Math.max(0, this.rows.length - 1)
  }

  /** Añade el sello si cabe, en la última fila o en una nueva. */
  add(item: Item) {
    const last = this.rows.at(-1)
    if (
      last &&
      last.width + GAP + item.width <= INNER_WIDTH &&
      this.usedHeight(last) + Math.max(last.height, item.height) <= INNER_HEIGHT
    ) {
      last.items.push(item)
      last.width += GAP + item.width
      last.height = Math.max(last.height, item.height)
      return true
    }
    const extra = this.rows.length ? GAP : 0
    if (item.width <= INNER_WIDTH && this.usedHeight() + extra + item.height <= INNER_HEIGHT) {
      this.rows.push({ items: [item], width: item.width, height: item.height })
      return true
    }
    return false
  }
}

const toItem = (stamp: StampData, scale: number): Item => {
  const width = Math.min(stamp.size * scale, INNER_WIDTH)
  return { stamp, width, height: Math.min(width / stamp.aspect, INNER_HEIGHT) }
}

/** Coloca en orden los sellos que quepan; devuelve los que no. */
function fill(shelves: Shelves, stamps: StampData[], scale: number) {
  const index = stamps.findIndex((stamp) => !shelves.add(toItem(stamp, scale)))
  return index < 0 ? [] : stamps.slice(index)
}

/** Número pseudoaleatorio estable en [-1, 1] a partir de un texto. */
function jitter(seed: string) {
  let hash = 2166136261
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return ((hash >>> 0) / 0xffffffff) * 2 - 1
}

/** Reparte filas y sellos con el hueco sobrante a partes iguales. */
function place(shelves: Shelves): PlacedStamp[] {
  const rowsHeight = shelves.rows.reduce((sum, row) => sum + row.height, 0)
  const rowGap = (INNER_HEIGHT - rowsHeight) / (shelves.rows.length + 1)
  let y = MARGIN + rowGap

  return shelves.rows.flatMap((row) => {
    const itemsWidth = row.items.reduce((sum, item) => sum + item.width, 0)
    const colGap = (INNER_WIDTH - itemsWidth) / (row.items.length + 1)
    let x = MARGIN + colGap

    const placed = row.items.map(({ stamp, width, height }) => {
      // Pequeño desplazamiento dentro del hueco libre, como un sello puesto a mano
      const dx = jitter(`${stamp.id}x`) * Math.min(colGap, GAP) * 0.4
      const dy = jitter(`${stamp.id}y`) * ((row.height - height) / 2 + Math.min(rowGap, GAP) * 0.4)
      const top = y + (row.height - height) / 2 + dy
      const result: PlacedStamp = {
        stamp,
        left: ((x + dx) / 1) * 100,
        top: (top / PAGE_HEIGHT) * 100,
        width: width * 100,
        rotate: jitter(stamp.id) * MAX_TILT,
      }
      x += width + colGap
      return result
    })

    y += row.height + rowGap
    return placed
  })
}

/**
 * Distribuye los sellos entre las páginas `first`…`last`.
 *
 * - Los sellos con página la ocupan en orden. Si no caben, la página se encoge
 *   hasta MIN_SCALE y lo que siga sin caber pasa a la página siguiente.
 * - Los sellos sin página van a la primera página que tenga hueco.
 * - Lo que no quepa en ninguna página se descarta con un aviso.
 */
export function layoutStamps(stamps: StampData[], first: number, last: number) {
  const pages = new Map<number, Shelves>()
  const loose = stamps.filter((stamp) => !stamp.page)
  let carry: StampData[] = []

  for (let page = first; page <= last; page++) {
    const queue = [...carry, ...stamps.filter((stamp) => stamp.page === page)]
    if (!queue.length) continue

    // La mayor escala a la que cabe todo; si ninguna basta, la mínima y el resto a la siguiente
    let shelves = new Shelves()
    carry = []
    for (let scale = 1; scale >= MIN_SCALE - 1e-9; scale -= 0.05) {
      shelves = new Shelves()
      carry = fill(shelves, queue, scale)
      if (!carry.length) break
    }
    pages.set(page, shelves)
  }

  // Sellos con página fuera de rango y sellos sin página: primer hueco disponible
  const orphans = stamps.filter((stamp) => stamp.page && (stamp.page < first || stamp.page > last))
  for (const stamp of [...carry, ...orphans, ...loose]) {
    let done = false
    for (let page = first; page <= last && !done; page++) {
      if (!pages.has(page)) pages.set(page, new Shelves())
      done = pages.get(page)!.add(toItem(stamp, 1))
    }
    if (!done) console.warn(`El sello "${stamp.id}" no cabe en ninguna página`)
  }

  return new Map([...pages].map(([page, shelves]) => [page, place(shelves)]))
}
