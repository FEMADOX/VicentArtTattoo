import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { inlineArtworkStyles } from '@/features/portfolio/styles'
import cn from '@/lib/utils'
import ArtworkDialog from '../../ArtworkDialog'
import type { InkDrawingProps } from '../types'
import InkOriginalControls from './controls/InkOriginalControls'
import InkSpeedControl from './controls/InkSpeedControl'
import { InkViewControls } from './controls/InkViewControls'
import useInkDrawingController from './hooks/useInkDrawingController'
import InkDrawingFrame from './InkDrawingFrame'
import InkDrawingSurface from './InkDrawingSurface'

const styles = {
  study: 'group/ink min-w-0',
  status:
    'flex min-h-12 items-center justify-between gap-4 text-xs/[inherit] text-body [&>span]:whitespace-nowrap [&>span]:text-muted-foreground px-4',
  controls:
    'flex flex-wrap gap-3 [&>button]:flex-1 [@media(width<=390px)]:flex-col px-3 pb-4'
}

const InkDrawing = ({
  video,
  image,
  paths,
  fill,
  sequence,
  initialComplete,
  onAnimationStart,
  inDialog = false,
  inlineGallery,
  originalAction
}: InkDrawingProps) => {
  const ink = useInkDrawingController({
    video,
    image,
    paths,
    fill,
    sequence,
    initialComplete,
    onAnimationStart,
    inDialog
  })

  return (
    <div
      className={styles.study}
      data-ink-study=""
      data-ink-state={ink.status}
      data-ink-phase={ink.phase}
      data-ink-views={ink.viewIndex}
      data-ink-video={ink.videoSource}
      data-drawing-state={ink.drawingState}
    >
      <InkSpeedControl
        speed={ink.speed}
        disabled={ink.speedDisabled}
        onChange={ink.changeSpeed}
        inlineGallery={inlineGallery}
      />
      <InkDrawingFrame {...ink.frame} inlineGallery={inlineGallery}>
        <InkDrawingSurface {...ink.surface} inlineGallery={inlineGallery} />
      </InkDrawingFrame>
      <InkViewControls
        sequence={sequence}
        views={ink.views}
        active={ink.exploring}
        viewerOpen={ink.viewerOpen}
      />
      <div
        className={inlineGallery ? inlineArtworkStyles.status : styles.status}
      >
        <p id={ink.statusId} role="status">
          {ink.label}
        </p>
        <span>{ink.duration}</span>
      </div>
      <div
        className={
          inlineGallery
            ? cn(
                inlineArtworkStyles.actions,
                originalAction && inlineArtworkStyles.actionsWithOriginal
              )
            : styles.controls
        }
      >
        <Button
          className="hover:cursor-pointer"
          variant="outline"
          onClick={ink.replay}
          disabled={!ink.canReplay}
        >
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Animation
        </Button>
        <InkOriginalControls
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
        {originalAction}
      </div>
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
