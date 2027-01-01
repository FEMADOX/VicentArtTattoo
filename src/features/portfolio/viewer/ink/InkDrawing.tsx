import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import inlineArtworkStyles from '@/features/portfolio/styles'
import ArtworkDialog from '../../ArtworkDialog'
import { revealGalleryFrame } from '../reveal-gallery-frame'
import type { InkDrawingProps } from '../types'
import OriginalControls from './controls/OriginalControls'
import SpeedControl from './controls/SpeedControl'
import { ViewControls } from './controls/ViewControls'
import DrawingFrame from './DrawingFrame'
import DrawingSurface from './DrawingSurface'
import useDrawingController from './hooks/useDrawingController'

const InkDrawing = ({
  video,
  image,
  paths,
  fill,
  sequence,
  initialComplete,
  initialSpeed,
  onControlsReady,
  onAnimationStart,
  inDialog = false,
  inlineGallery,
  originalAction
}: InkDrawingProps) => {
  const ink = useDrawingController({
    video,
    image,
    paths,
    fill,
    sequence,
    initialComplete,
    initialSpeed,
    onAnimationStart,
    inDialog
  })
  const singleDrawingAction = inlineGallery && !video
  const canSkip = inlineGallery && ink.status !== 'complete'
  const showStill = inlineGallery && video && ink.originalVisible

  return (
    <div
      className="group/ink min-w-0"
      data-ink-study=""
      data-ink-state={ink.status}
      data-ink-phase={ink.phase}
      data-ink-views={ink.viewIndex}
      data-ink-video={ink.videoSource}
      data-drawing-state={ink.drawingState}
    >
      <SpeedControl
        speed={ink.speed}
        disabled={ink.speedDisabled}
        onChange={ink.changeSpeed}
        inlineGallery={inlineGallery}
      />
      <DrawingFrame
        {...ink.frame}
        hideVideoControls={Boolean(showStill)}
        inlineGallery={inlineGallery}
      >
        <DrawingSurface {...ink.surface} inlineGallery={inlineGallery} />
      </DrawingFrame>
      <ViewControls
        sequence={sequence}
        views={ink.views}
        active={ink.exploring}
        viewerOpen={ink.viewerOpen}
      />
      <div
        className={
          inlineGallery
            ? inlineArtworkStyles.status
            : 'flex min-h-12 items-center justify-between gap-4 text-xs/[inherit] text-body [&>span]:whitespace-nowrap [&>span]:text-muted-foreground px-4'
        }
      >
        <p id={ink.statusId} role="status">
          {ink.label}
        </p>
        <span>{ink.duration}</span>
      </div>
      <fieldset
        ref={onControlsReady}
        tabIndex={onControlsReady ? -1 : undefined}
        aria-label="Drawing controls"
        className={
          inlineGallery
            ? inlineArtworkStyles.actions
            : 'flex flex-wrap gap-3 [&>button]:flex-1 [@media(width<=390px)]:flex-col px-3 pb-4'
        }
      >
        {inlineGallery && video && (
          <Button
            className="hover:cursor-pointer"
            variant="outline"
            onClick={showStill ? ink.showRecordedViews : ink.showOriginal}
          >
            {showStill ? 'Explore recorded views' : 'Show still photo'}
          </Button>
        )}
        <Button
          className={
            singleDrawingAction
              ? 'col-span-full hover:cursor-pointer'
              : 'hover:cursor-pointer'
          }
          variant="outline"
          onClick={
            canSkip
              ? ink.finish
              : event => {
                  if (inlineGallery) revealGalleryFrame(event.currentTarget)
                  ink.replay()
                }
          }
          disabled={!canSkip && !ink.canReplay}
        >
          {!canSkip && (
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
          )}
          {canSkip
            ? 'Skip drawing'
            : inlineGallery
              ? 'Replay drawing'
              : 'Animation'}
        </Button>
        {!inlineGallery && (
          <OriginalControls
            className="hover:cursor-pointer"
            video={video}
            inDialog={inDialog}
            status={ink.status}
            showOriginalDisabled={ink.showOriginalDisabled}
            onFinish={ink.finish}
            onShowOriginal={ink.showOriginal}
            onShowViewer={ink.showViewer}
            onOriginalButton={ink.setOriginalElement}
          />
        )}
        {originalAction}
      </fieldset>
      {!inDialog && (
        <ArtworkDialog
          title="Original photograph"
          image={ink.viewerImage}
          open={ink.viewerOpen}
          onClose={ink.closeViewer}
          returnFocus={ink.returnFocus}
        />
      )}
    </div>
  )
}

export default InkDrawing
