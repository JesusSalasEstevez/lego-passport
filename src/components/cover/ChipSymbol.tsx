/** Símbolo de pasaporte biométrico. Se dibuja alrededor de (0, 0). */
export function ChipSymbol({ gold }: { gold: string }) {
  return (
    <>
      <rect x="-34" y="-19" width="68" height="38" fill={gold} />
      <circle r="9" fill="none" strokeWidth="4" className="stroke-passport" />
    </>
  )
}
