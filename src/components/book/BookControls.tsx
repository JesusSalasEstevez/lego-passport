import { BookX, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react'

interface BookControlsProps {
  visible: boolean
  canGoNext: boolean
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
}

function ControlButton({
  icon: Icon,
  label,
  onClick,
  disabled,
}: {
  icon: LucideIcon
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="cursor-pointer rounded-full bg-white/90 p-3 text-stone-700 shadow-md transition hover:bg-white disabled:cursor-default disabled:opacity-40"
    >
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}

export function BookControls({ visible, canGoNext, onPrevious, onNext, onClose }: BookControlsProps) {
  return (
    <nav
      aria-label="Controles del libro"
      className={`flex gap-3 transition-all ${visible ? 'visible opacity-100' : 'invisible opacity-0'}`}
    >
      <ControlButton icon={ChevronLeft} label="Página anterior" onClick={onPrevious} />
      <ControlButton icon={BookX} label="Cerrar libro" onClick={onClose} />
      <ControlButton icon={ChevronRight} label="Página siguiente" onClick={onNext} disabled={!canGoNext} />
    </nav>
  )
}
