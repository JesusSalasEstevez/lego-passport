const TEXT_PROPS = {
  x: 0,
  y: 11,
  textAnchor: 'middle',
  fontSize: 29,
  fontStyle: 'italic',
  fontWeight: 900,
  fontFamily: 'Arial Black, Arial, sans-serif',
  textLength: 64,
  lengthAdjust: 'spacingAndGlyphs',
  strokeLinejoin: 'round',
} as const

/** Logotipo enmarcado de la parte superior. Se dibuja alrededor de (0, 0). */
export function LegoLogo({ gold }: { gold: string }) {
  return (
    <>
      <rect x="-39" y="-39" width="78" height="78" fill="none" stroke={gold} strokeWidth="2" />
      <text {...TEXT_PROPS} fill="none" stroke={gold} strokeWidth="9">
        LEGO
      </text>
      <text {...TEXT_PROPS} fill="none" strokeWidth="4" className="stroke-passport">
        LEGO
      </text>
      <text {...TEXT_PROPS} fill={gold}>
        LEGO
      </text>
    </>
  )
}
