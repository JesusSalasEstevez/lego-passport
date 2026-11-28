import type { StampData, StampDefinition } from './types'

/**
 * Sellos del pasaporte, en el orden en que se estampan.
 *
 * Para añadir uno basta con dejar su SVG en `art/`: aparece solo, con valores por
 * defecto, en la primera página donde quepa. Añádelo aquí para darle nombre, tinta,
 * tamaño o página. El SVG debe ser de un solo color sobre fondo transparente: su
 * forma se usa como máscara y se rellena con la tinta.
 */
/** Diámetro común (en proporción al ancho de la página) de los sellos de círculo con ladrillo y rótulo. */
const BRICK_LABEL_DIAMETER = 0.3

/**
 * Tamaño de un sello de la familia de ladrillo con rótulo para que su círculo mida
 * BRICK_LABEL_DIAMETER. `circle` es la parte del ancho del dibujo que ocupa el círculo
 * (1 si lo llena; menos si el SVG tiene margen o algo sobresale).
 */
// También lo usa brick-2025: se dibuja aparte (no sigue el estándar de la skill
// round-brick-stamp) pero comparte el diámetro de círculo con la familia.
const brickLabel = (circle: number) => ({ size: Math.round((BRICK_LABEL_DIAMETER / circle) * 1000) / 1000 })

const CATALOG: StampDefinition[] = [
  // Página 2
  { id: 'rose', label: 'Rosa', size: 0.3, aspect: 1.02, page: 2 },
  { id: 'brick-2025', label: 'Ladrillo 2025', ...brickLabel(0.99), aspect: 1, page: 2 },
  { id: 'leicester-figure', label: 'Minifigura de Leicester Square', size: 0.311, aspect: 0.99, page: 2 },
  { id: 'leicester-brick', label: 'Leicester Square, UK', ...brickLabel(0.99), aspect: 1, page: 2 },
  { id: 'no-limits', label: 'No Limits', size: 0.3, aspect: 1, page: 2 },
  { id: 'dragon-brick', label: 'Dragón de ladrillos', size: 0.34, aspect: 1.12, page: 2 },
  // Página 3
  { id: 'amsterdam-brick', label: 'Amsterdam, Netherlands', ink: 'red', ...brickLabel(0.99), aspect: 1, page: 3 },
  { id: 'windmill', label: 'Molino de Amsterdam', ink: 'blue', size: 0.3, aspect: 0.99, page: 3 },
  { id: 'turbine', label: 'Rueda', size: 0.35, aspect: 1.06, page: 3 },
  { id: 'swoosh-brick', label: 'Ladrillo con swoosh', size: 0.29, aspect: 0.97, page: 3 },
  { id: 'keytar', label: 'Keytar', size: 0.35, aspect: 1.05, page: 3 },
  { id: 'hamburg-brick', label: 'Hamburg, Germany', ...brickLabel(0.99), aspect: 1, page: 3 },
  // Página 4
  { id: 'blue-dog', label: 'Perro azul', ink: 'sky', size: 0.32, aspect: 1.01, page: 4 },
  { id: 'copenhagen-guard', label: 'Guardia de Copenhagen', size: 0.29, aspect: 1.03, page: 4 },
  { id: 'kobenhavn-brick', label: 'København, Denmark', ...brickLabel(0.99), aspect: 1, page: 4 },
  { id: 'tivoli-brick', label: 'Tivoli Gardens, Denmark', ...brickLabel(0.99), aspect: 1, page: 4 },
  { id: 'heart-brick', label: 'Ladrillo corazón', size: 0.29, aspect: 0.99, page: 4 },
  { id: 'copenhagen-airport', label: 'Copenhagen Airport T2', size: 0.29, aspect: 1.02, page: 4 },
  { id: 'plane', label: 'Avión', size: 0.28, aspect: 1.01, page: 4 },
  // Página 5
  { id: 'munich-triangle', label: 'Munich MUC-T2 LEGO Store', size: 0.33, aspect: 1.14, page: 5 },
  { id: 'munich-airport', label: 'Munich Airport T2', size: 0.28, aspect: 1.05, page: 5 },
  { id: 'clone-trooper', label: 'Casco de clon', size: 0.27, aspect: 1.03, page: 5 },
  { id: 'rose-oval', label: 'Rosa con corazones', ink: 'teal', size: 0.2, aspect: 0.74, page: 5 },
  { id: 'party-figure', label: 'Minifigura de fiesta', size: 0.28, aspect: 1.05, page: 5 },
  { id: 'brick-2026', label: 'Ladrillo 2026', size: 0.26, aspect: 1.01, page: 5 },
  { id: 'trophy-figure', label: 'Minifigura con trofeo', size: 0.25, aspect: 0.94, page: 5 },
  { id: 'ninjago-15', label: 'Ninjago 15', ink: 'navy', size: 0.24, aspect: 1.08, page: 5 },
  { id: 'race-car', label: 'Coche de carreras', size: 0.27, aspect: 1, page: 5 },
  { id: 'flower-postage', label: 'Flor', size: 0.21, aspect: 1.04, page: 5 },
  { id: 'helmet-tile', label: 'Casco', size: 0.22, aspect: 1.03, page: 5 },
  // Página 6
  { id: 'galaxy', label: 'The Galaxy Plays Back!', size: 0.31, aspect: 1.08, page: 6 },
  { id: 'red-figure', label: 'Minifigura con regalos', ink: 'red', size: 0.37, aspect: 1.1, page: 6 },
  { id: 'beijing-postage', label: 'The LEGO Store Beijing, Year 2026', ink: 'red', size: 0.56, aspect: 0.79, page: 6 },
  // Páginas 7, 8 y 9
  { id: 'beijing-skyline', label: 'Beijing', ink: 'blue', size: 0.77, aspect: 1.03, page: 7 },
  { id: 'hangzhou', label: 'The LEGO Store Hangzhou, Year 2026', ink: 'blue', size: 0.58, aspect: 0.99, page: 8 },
  { id: 'friends-photo', label: 'Minifiguras chocando el puño', ink: 'yellow', size: 0.8, aspect: 1.01, page: 9 },
]

const DEFAULTS = { ink: 'black', size: 0.3, aspect: 1, page: 0 } as const

/** URL de cada SVG de `art/`, indexada por su nombre de archivo. */
const ART = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('./art/*.svg', { eager: true, query: '?url', import: 'default' }),
  ).map(([path, url]) => [path.slice('./art/'.length, -'.svg'.length), url]),
)

const complete = (definition: StampDefinition): StampData => ({
  ...DEFAULTS,
  label: `Sello ${definition.id}`,
  ...definition,
  art: ART[definition.id],
})

const listed = new Set(CATALOG.map((stamp) => stamp.id))

/** Sellos del catálogo con dibujo, seguidos de los SVG de `art/` que no están en el catálogo. */
export const STAMPS: StampData[] = [
  ...CATALOG.filter((stamp) => {
    if (ART[stamp.id]) return true
    console.warn(`Sello "${stamp.id}" sin dibujo: falta art/${stamp.id}.svg`)
    return false
  }).map(complete),
  ...Object.keys(ART)
    .filter((id) => !listed.has(id))
    .sort()
    .map((id) => complete({ id })),
]
