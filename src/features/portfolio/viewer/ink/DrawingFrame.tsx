import inlineArtworkStyles from '@/features/portfolio/styles'
import TattooVideoViewer from '@/features/portfolio/viewer/TattooVideoViewer'
import type { DrawingFrameProps } from '@/features/portfolio/viewer/types'
import EnlargeButton from './controls/EnlargeButton'

const DrawingFrame = ({
  video,
  hideVideoControls,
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
}: DrawingFrameProps) => {
  if (video)
    return (
      <TattooVideoViewer
        video={video}
        image={image}
        onFrameChange={onFrameChange}
        complete={complete}
        hideControls={hideVideoControls}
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
          : 'relative isolate block w-full overflow-hidden border border-border bg-[#f2f2f2] p-0 text-left text-[#171717]'
      }
      {...pointerHandlers}
      style={{ touchAction: 'pan-y pinch-zoom' }}
      data-gallery-frame={inlineGallery ? '' : undefined}
    >
      {children}
      {!inDialog && (
        <EnlargeButton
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

export default DrawingFrame
