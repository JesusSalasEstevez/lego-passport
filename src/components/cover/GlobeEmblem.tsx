const STUDS = [
  [-15, -15],
  [15, -15],
  [-15, 15],
  [15, 15],
]

/** Globo terráqueo con el ladrillo 2x2 en el centro. Se dibuja alrededor de (0, 0). */
export function GlobeEmblem({ gold }: { gold: string }) {
  return (
    <>
      <mask id="globe-hole" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200">
        <rect x="-100" y="-100" width="200" height="200" fill="white" />
        <rect x="-42" y="-42" width="84" height="84" fill="black" />
      </mask>

      <g fill="none" stroke={gold} strokeWidth="4.5" mask="url(#globe-hole)">
        <circle r="93" />
        <ellipse rx="34" ry="93" />
        <ellipse rx="68" ry="93" />
        <path d="M0 -93V93M-93 0H93" />
        <path d="M-80 -48Q0 -24 80 -48M-80 48Q0 24 80 48" />
        <path d="M-52 -77Q0 -62 52 -77M-52 77Q0 62 52 77" />
      </g>

      <rect x="-32" y="-32" width="64" height="64" rx="2" fill={gold} />
      {STUDS.map(([x, y]) => (
        <g key={`${x},${y}`} transform={`translate(${x} ${y})`}>
          <circle r="11" className="fill-passport" />
          <text
            y="2.5"
            fill={gold}
            textAnchor="middle"
            fontSize="7"
            fontStyle="italic"
            fontWeight="900"
            fontFamily="Arial Black, Arial, sans-serif"
          >
            LEGO
          </text>
        </g>
      ))}
    </>
  )
}
