import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { revealGalleryFrame } from '../reveal-gallery-frame'

type DrawingRetryProps = {
  failed: boolean
  requested: boolean
  enabled: boolean
  inlineGallery?: boolean | undefined
  fillRow: boolean
  buttonRef: (button: HTMLButtonElement | null) => void
  onRetry: () => void
}

const DrawingRetry = ({
  failed,
  requested,
  enabled,
  inlineGallery,
  fillRow,
  buttonRef,
  onRetry
}: DrawingRetryProps) => {
  const pending = requested && !failed
  if (pending && !inlineGallery) return null
  return (
    <Button
      ref={buttonRef}
      variant="outline"
      className={fillRow ? 'col-span-full' : undefined}
      aria-disabled={pending || undefined}
      onClick={
        pending
          ? undefined
          : event => {
              if (inlineGallery) revealGalleryFrame(event.currentTarget)
              onRetry()
            }
      }
      disabled={!enabled && !pending}
    >
      {inlineGallery && <Play data-icon="inline-start" aria-hidden="true" />}
      {failed ? 'Retry drawing' : 'Play drawing'}
    </Button>
  )
}

export default DrawingRetry
