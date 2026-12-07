import type { ReactNode } from 'react'
import type { TattooImage } from '../types'
import type { TattooVideoConfig } from '../utils/video-view'
import type useTattooViews from './hooks/useTattooViews'
import { InkEnlargeButton } from './InkViewControls'
import TattooVideoViewer from './TattooVideoViewer'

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
  multiple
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
      >
        {children}
      </TattooVideoViewer>
    )
  return (
    <div
      ref={onFrameChange}
      className={styles.frame}
      {...pointerHandlers}
      style={{ touchAction: 'pan-y pinch-zoom' }}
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
