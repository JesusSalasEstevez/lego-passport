/** Tintas de tampón habituales. Un sello puede usar uno de estos nombres o cualquier color CSS. */
export const INKS = {
  black: '#232129',
  red: '#c42a45',
  blue: '#2350a8',
  sky: '#2f7fd0',
  teal: '#1f5f86',
  navy: '#183f7a',
  yellow: '#dcbc12',
} as const

export type InkName = keyof typeof INKS

export const inkColor = (ink: string) => INKS[ink as InkName] ?? ink
