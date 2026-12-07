import { Button } from '@/components/ui/button'
import type { TattooVideoConfig } from '../utils/video-view'

type InkOriginalControlsProps = {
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
          variant="outline"
          onClick={onFinish}
          disabled={status === 'complete'}
        >
          Skip drawing
        </Button>
        <Button
          ref={onOriginalButton}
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
      variant="outline"
      onClick={onShowOriginal}
      disabled={showOriginalDisabled}
    >
      Show original
    </Button>
  )
}

export default InkOriginalControls
