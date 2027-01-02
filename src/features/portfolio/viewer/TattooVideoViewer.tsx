import { useInView } from 'motion/react'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { Button } from '@/components/ui/button'
import Slider from '@/components/ui/slider'
import cn from '@/lib/utils'
import inlineArtworkStyles from '../styles'
import type { TattooImage } from '../types'
import {
  getPointerVideoPosition,
  getVideoPositionText,
  type TattooVideoConfig
} from '../utils/video-view'
import { markTouchAngleDragLearned } from './drag-hint-store'
import useAngleDrag from './hooks/useAngleDrag'
import useTattooVideoPlayback from './hooks/useTattooVideoPlayback'
import VideoDragHint from './VideoDragHint'

const styles = {
  layer: 'pointer-events-none absolute inset-0 size-full object-contain'
}

const getVideoHint = (
  state: string | Error,
  interactive: boolean,
  complete: boolean
) => {
  if (state instanceof Error)
    return 'Other views could not load. The photograph is still available.'
  if (interactive)
    return 'Drag the tattoo or use Viewing angle to explore the recorded views.'
  return complete
    ? 'Preparing the recorded views…'
    : 'Explore the recorded views when the drawing finishes.'
}

type TattooVideoViewerProps = {
  video: TattooVideoConfig
  image: TattooImage
  onFrameChange?: ((element: HTMLDivElement | null) => void) | undefined
  complete: boolean
  resetKey: number
  reducedMotion: boolean
  children: ReactNode
  inlineGallery?: boolean | undefined
  hideControls?: boolean | undefined
}

const TattooVideoViewer = ({
  video,
  image,
  onFrameChange,
  complete,
  resetKey,
  reducedMotion,
  children,
  inlineGallery,
  hideControls
}: TattooVideoViewerProps) => {
  const angleId = useId()
  const viewerRef = useRef<HTMLDivElement>(null)
  const startPosition = useRef(0)
  const lastResetKey = useRef(resetKey)
  const {
    videoRef,
    overlayRef,
    frameRef,
    frameElementRef,
    positionRef,
    position,
    time,
    state,
    transition,
    interactive,
    updatePosition,
    resetView,
    flushPosition,
    cancelPosition,
    retry
  } = useTattooVideoPlayback({
    video,
    image,
    onFrameChange,
    complete,
    reducedMotion
  })
  const frameInView = useInView(frameElementRef, { amount: 0.5 })
  const canShowDragHint = interactive && !hideControls
  const { pointerHandlers, cancel } = useAngleDrag({
    enabled: interactive,
    onStart: () => {
      startPosition.current = positionRef.current
    },
    onChange: (deltaX, width) =>
      updatePosition(
        getPointerVideoPosition(startPosition.current, deltaX, width)
      ),
    onEnd: pointerType => {
      flushPosition()
      if (pointerType === 'touch') markTouchAngleDragLearned()
    },
    onCancel: cancelPosition
  })
  const videoFailed = state instanceof Error
  const inlineRetry = inlineGallery && videoFailed

  useEffect(() => {
    if (lastResetKey.current === resetKey) return
    lastResetKey.current = resetKey
    cancel()
    resetView()
  }, [cancel, resetKey, resetView])

  const reset = () => {
    cancel()
    resetView()
  }

  return (
    <div ref={viewerRef}>
      <div
        ref={frameRef}
        className={cn(
          'relative overflow-hidden bg-black',
          canShowDragHint && 'cursor-grab active:cursor-grabbing',
          inlineGallery && inlineArtworkStyles.frame
        )}
        style={{
          aspectRatio: inlineGallery
            ? undefined
            : `${image.width} / ${image.height}`,
          touchAction: 'pan-y pinch-zoom'
        }}
        data-gallery-frame={inlineGallery ? '' : undefined}
        data-ink-video-frame
        data-video-state={videoFailed ? 'error' : state}
        data-video-position={position}
        data-video-time={time}
        data-video-transition={transition}
        {...pointerHandlers}
      >
        {children}
        <video
          ref={videoRef}
          data-tattoo-video
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className={cn(
            styles.layer,
            'z-4',
            interactive ? 'opacity-100' : 'opacity-0'
          )}
        />
        <canvas
          ref={overlayRef}
          aria-hidden="true"
          tabIndex={-1}
          data-video-cut-overlay
          className={cn(
            styles.layer,
            'z-5',
            transition === 'holding' && interactive
              ? 'opacity-100'
              : 'opacity-0'
          )}
          style={{
            transition:
              transition === 'fading' && !reducedMotion
                ? 'opacity 240ms ease'
                : 'none'
          }}
        />
        {canShowDragHint && frameInView && (
          <VideoDragHint viewerRef={viewerRef} ready={transition === 'idle'} />
        )}
      </div>
      <div
        className={cn(
          inlineGallery
            ? inlineArtworkStyles.recordedControls
            : 'flex flex-col gap-3 border-t border-border px-4 py-3',
          hideControls && 'invisible'
        )}
      >
        <div className="grid items-center gap-2 font-label text-xs sm:grid-cols-1 sm:gap-4">
          <div className="flex justify-between items-center gap-3">
            <span id={angleId}>Viewing angle</span>
            <Button
              className="hover:cursor-pointer"
              type="button"
              variant="outline"
              size="sm"
              disabled={!interactive && !inlineRetry}
              onClick={inlineRetry ? retry : reset}
              aria-label={inlineRetry ? 'Retry recorded views' : undefined}
            >
              {inlineRetry ? 'Retry' : 'Reset view'}
            </Button>
          </div>
          <Slider
            className="hover:cursor-pointer"
            aria-labelledby={angleId}
            aria-valuetext={getVideoPositionText(position)}
            min={-100}
            max={100}
            step={1}
            disabled={!interactive}
            value={[position]}
            onValueChange={values => {
              cancel()
              updatePosition(values[0] ?? 0)
            }}
          />
        </div>
        <div
          className={
            inlineGallery
              ? 'grid content-start justify-items-start gap-2'
              : 'flex flex-wrap items-center justify-between gap-3'
          }
        >
          <p
            className={cn(
              'max-w-96 text-sm text-muted-foreground',
              inlineGallery && 'self-start'
            )}
            role="status"
          >
            {getVideoHint(state, interactive, complete)}
          </p>
          {videoFailed && !inlineGallery && (
            <Button type="button" variant="outline" size="sm" onClick={retry}>
              Retry recorded views
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

export default TattooVideoViewer
