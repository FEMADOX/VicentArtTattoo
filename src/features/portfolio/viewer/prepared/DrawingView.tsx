import { type ReactNode, useState } from 'react'
import inlineArtworkStyles from '../../styles'
import type { TattooImage } from '../../types'
import type { TattooVideoConfig } from '../../utils/video-view'
import SpeedControl from '../ink/controls/SpeedControl'
import DrawingPhoto from './DrawingPhoto'
import DrawingPhotoToggle from './DrawingPhotoToggle'
import DrawingRetry from './DrawingRetry'
import DrawingStatus from './DrawingStatus'
import OutsideOriginalPhoto from './OutsideOriginalPhoto'

type DrawingViewProps = {
  image: TattooImage
  video?: TattooVideoConfig | undefined
  inDialog: boolean
  failed: boolean
  requested: boolean
  complete: boolean
  enabled: boolean
  speed: number
  onSpeedChange: (values: number[]) => void
  onPlayButton: (button: HTMLButtonElement | null) => void
  onRetry: () => void
  inlineGallery?: boolean | undefined
  originalAction?: ReactNode
}

const DrawingView = ({
  image,
  video,
  inDialog,
  failed,
  requested,
  complete,
  enabled,
  speed,
  onSpeedChange,
  onPlayButton,
  onRetry,
  inlineGallery,
  originalAction
}: DrawingViewProps) => {
  const [originalVisible, setOriginalVisible] = useState(false)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [originalElement, setOriginalElement] =
    useState<HTMLButtonElement | null>(null)
  const actions = (
    <>
      <DrawingPhotoToggle
        inDialog={inDialog}
        video={video}
        originalVisible={originalVisible}
        inlineGallery={inlineGallery}
        onChange={setOriginalVisible}
      />
      <DrawingRetry
        failed={failed}
        requested={requested}
        enabled={enabled}
        inlineGallery={inlineGallery}
        fillRow={Boolean(inlineGallery && !video)}
        buttonRef={onPlayButton}
        onRetry={onRetry}
      />
    </>
  )
  return (
    <div
      data-ink-study=""
      data-ink-video={video?.sources.at(-1)?.src}
      data-drawing-state={
        failed ? 'unavailable' : requested ? 'preparing' : 'idle'
      }
    >
      {inlineGallery && (
        <SpeedControl
          speed={speed}
          disabled={!enabled}
          onChange={onSpeedChange}
          inlineGallery
        />
      )}
      <DrawingPhoto
        image={image}
        video={video}
        originalVisible={originalVisible}
        enabled={enabled}
        complete={complete}
        inlineGallery={inlineGallery}
      />
      <DrawingStatus
        failed={failed}
        requested={requested}
        inlineGallery={inlineGallery}
      />
      {inlineGallery ? (
        <div className={inlineArtworkStyles.actions}>
          {actions}
          {originalAction}
        </div>
      ) : (
        actions
      )}
      <OutsideOriginalPhoto
        inDialog={inDialog}
        image={image}
        originalElement={originalElement}
        onOriginalButton={setOriginalElement}
        viewerOpen={viewerOpen}
        onOpen={() => setViewerOpen(true)}
        onClose={() => setViewerOpen(false)}
      />
    </div>
  )
}

export default DrawingView
