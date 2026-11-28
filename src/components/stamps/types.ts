import type { InkName } from './inks'

/** Lo que se escribe en el catálogo para cada sello. Solo `id` es obligatorio. */
export interface StampDefinition {
  /** Nombre del SVG en `art/` sin la extensión. */
  id: string
  /** Texto alternativo para lectores de pantalla. */
  label?: string
  /** Color de la tinta: un nombre de la paleta o cualquier color CSS. */
  ink?: InkName | (string & {})
  /** Ancho del sello en proporción al ancho de la página (0.3 = 30 %). */
  size?: number
  /** Ancho / alto del dibujo. Si no se indica se reserva un hueco cuadrado. */
  aspect?: number
  /** Página preferida. Sin ella, el sello va a la primera página donde quepa. */
  page?: number
}

/** Sello listo para pintar: definición completa más la URL de su dibujo. */
export interface StampData extends Required<StampDefinition> {
  art: string
}

/** Sello colocado en una página. Posición y tamaño en % de la caja de la página. */
export interface PlacedStamp {
  stamp: StampData
  left: number
  top: number
  width: number
  rotate: number
}
