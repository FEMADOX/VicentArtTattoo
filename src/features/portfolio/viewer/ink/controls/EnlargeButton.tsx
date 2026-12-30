import { Maximize2 } from 'lucide-react'
import type { RefCallback } from 'react'
import { Button } from '@/components/ui/button'

type EnlargeButtonProps = {
  multiple: boolean
  buttonRef: RefCallback<HTMLButtonElement>
  onClick: () => void
  statusId: string
  alt: string
}

const EnlargeButton = ({
  multiple,
  buttonRef,
  onClick,
  statusId,
  alt
}: EnlargeButtonProps) => {
  if (multiple) {
    return (
      <Button
        ref={buttonRef}
        variant="secondary"
        className="absolute right-3 bottom-3 z-4"
        onClick={onClick}
        onPointerDown={event => event.stopPropagation()}
        onPointerMove={event => event.stopPropagation()}
        aria-describedby={statusId}
      >
        <Maximize2 data-icon="inline-start" aria-hidden="true" />
        Enlarge image
      </Button>
    )
  }
  return (
    <button
      ref={buttonRef}
      type="button"
      className="absolute inset-0 z-4 cursor-zoom-in"
      onClick={onClick}
      aria-label={`View original: ${alt}`}
      aria-describedby={statusId}
    >
      <span
        className="absolute right-3 bottom-3 inline-flex min-h-11 items-center gap-2 border border-border bg-background/90 px-3 py-2 font-label text-xs text-foreground"
        aria-hidden="true"
      >
        <Maximize2 size={16} />
        View original
      </span>
    </button>
  )
}

export default EnlargeButton
