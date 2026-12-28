import { Button } from '@/components/ui/button'
import type { TattooVideoConfig } from '@/features/portfolio/utils/video-view'

type InkOriginalControlsProps = {
  className?: string
  video: TattooVideoConfig | undefined
  inDialog: boolean
  status: string
  showOriginalDisabled: boolean
  onFinish: () => void
  onShowOriginal: () => void
  onShowViewer: () => void
  onOriginalButton: (element: HTMLButtonElement | null) => void
}

const InkOriginalControls = ({
  className,
  video,
  inDialog,
  status,
  showOriginalDisabled,
  onFinish,
  onShowOriginal,
  onShowViewer,
  onOriginalButton
}: InkOriginalControlsProps) => {
  if (inDialog)
    return (
      <Button
        className={className}
        variant="outline"
        onClick={onFinish}
        disabled={status === 'complete'}
      >
        Skip drawing
      </Button>
    )

  if (video)
    return (
      <>
        <Button
          className={className}
          variant="outline"
          onClick={onFinish}
          disabled={status === 'complete'}
        >
          Skip drawing
        </Button>
        <Button
          ref={onOriginalButton}
          className={className}
          variant="outline"
          onClick={onShowViewer}
          disabled={status !== 'complete'}
        >
          Original photo
        </Button>
      </>
    )

  return (
    <Button
      className={className}
      variant="outline"
      onClick={onShowOriginal}
      disabled={showOriginalDisabled}
    >
      Show original
    </Button>
  )
}

export default InkOriginalControls
