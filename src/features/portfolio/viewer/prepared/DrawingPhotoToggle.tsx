import { Button } from '@/components/ui/button'
import type { TattooVideoConfig } from '../../utils/video-view'

type DrawingPhotoToggleProps = {
  inDialog: boolean
  video?: TattooVideoConfig | undefined
  originalVisible: boolean
  inlineGallery?: boolean | undefined
  onChange: (visible: boolean) => void
}

const DrawingPhotoToggle = ({
  inDialog,
  video,
  originalVisible,
  inlineGallery,
  onChange
}: DrawingPhotoToggleProps) => {
  if (!inDialog || !video) return null
  return (
    <Button variant="outline" onClick={() => onChange(!originalVisible)}>
      {originalVisible
        ? 'Explore recorded views'
        : inlineGallery
          ? 'Show still photo'
          : 'Original photo'}
    </Button>
  )
}

export default DrawingPhotoToggle
