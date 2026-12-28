import type { ReactNode } from 'react'
import { inlineArtworkStyles } from '@/features/portfolio/styles'
import type { TattooImage } from '@/features/portfolio/types'
import type { TattooVideoConfig } from '@/features/portfolio/utils/video-view'
import type useTattooViews from '@/features/portfolio/viewer/hooks/useTattooViews'
import TattooVideoViewer from '../TattooVideoViewer'
import { InkEnlargeButton } from './controls/InkViewControls'

const styles = {
  frame:
    'relative isolate block w-full overflow-hidden border border-border bg-[#f2f2f2] p-0 text-left text-[#171717]'
}

export type InkDrawingFrameProps = {
  video: TattooVideoConfig | undefined
  image: TattooImage
  onFrameChange: (element: HTMLDivElement | null) => void
  complete: boolean
  resetKey: number
  reducedMotion: boolean
  children: ReactNode
  pointerHandlers: ReturnType<typeof useTattooViews>['pointerHandlers']
  inDialog: boolean
  onEnlarge: () => void
  onEnlargeButton: (element: HTMLButtonElement | null) => void
  statusId: string
  multiple: boolean
  inlineGallery?: boolean | undefined
}

const InkDrawingFrame = ({
  video,
  image,
  onFrameChange,
  complete,
  resetKey,
  reducedMotion,
  children,
  pointerHandlers,
  inDialog,
  onEnlarge,
  onEnlargeButton,
  statusId,
  multiple,
  inlineGallery
}: InkDrawingFrameProps) => {
  if (video)
    return (
      <TattooVideoViewer
        video={video}
        image={image}
        onFrameChange={onFrameChange}
        complete={complete}
        resetKey={resetKey}
        reducedMotion={reducedMotion}
        inlineGallery={inlineGallery}
      >
        {children}
      </TattooVideoViewer>
    )
  return (
    <div
      ref={onFrameChange}
      className={
        inlineGallery
          ? `${inlineArtworkStyles.frame} isolate bg-card`
          : styles.frame
      }
      {...pointerHandlers}
      style={{ touchAction: 'pan-y pinch-zoom' }}
      data-gallery-frame={inlineGallery ? '' : undefined}
    >
      {children}
      {!inDialog && (
        <InkEnlargeButton
          multiple={multiple}
          buttonRef={onEnlargeButton}
          onClick={onEnlarge}
          statusId={statusId}
          alt={image.alt}
        />
      )}
    </div>
  )
}

export default InkDrawingFrame
