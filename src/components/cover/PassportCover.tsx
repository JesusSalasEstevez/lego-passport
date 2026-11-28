import { ChipSymbol } from './ChipSymbol'
import { GlobeEmblem } from './GlobeEmblem'
import { LegoLogo } from './LegoLogo'

const GOLD = 'url(#gold-foil)'

/** Portada roja con estampado dorado, según inspiration/passport.png. */
export function PassportCover() {
  return (
    <div className="leather relative h-full w-full rounded-r-[5%] bg-passport">
      <svg viewBox="0 0 350 497" className="h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="gold-foil" gradientUnits="userSpaceOnUse" x1="-90" y1="-90" x2="90" y2="90" spreadMethod="reflect">
            <stop offset="0" stopColor="#b98d3e" />
            <stop offset="0.35" stopColor="#f6dc90" />
            <stop offset="0.6" stopColor="#d4aa55" />
            <stop offset="1" stopColor="#fbe9ae" />
          </linearGradient>
        </defs>

        <g transform="translate(175 80)">
          <LegoLogo gold={GOLD} />
        </g>
        <g transform="translate(175 233)">
          <GlobeEmblem gold={GOLD} />
        </g>
        <g transform="translate(175 417)">
          <ChipSymbol gold={GOLD} />
        </g>

        {/* Grapas del lomo */}
        <path d="M2 110v32M2 355v32" stroke="#d9d9d9" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  )
}
