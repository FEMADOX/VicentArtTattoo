import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'
import ArtworkDialog from '../ArtworkDialog'
import InkDrawingSurface from './InkDrawingSurface'
import { InkViewControls } from './InkViewControls'
import type { InkDrawingProps } from './types'
import useInkDrawingController from './hooks/useInkDrawingController'
import InkSpeedControl from './InkSpeedControl'
import InkDrawingFrame from './InkDrawingFrame'
import InkOriginalControls from './InkOriginalControls'

const styles = {
  study: 'group/ink min-w-0',
  status: 'flex min-h-12 items-center justify-between gap-4 text-xs/[inherit] text-body [&>span]:whitespace-nowrap [&>span]:text-muted-foreground',
  controls: 'flex flex-wrap gap-3 [&>button]:flex-1 [@media(width<=390px)]:flex-col'
}

const InkDrawing = ({ video, image, paths, fill, sequence, initialComplete, onAnimationStart, inDialog = false }: InkDrawingProps) => {
  const ink = useInkDrawingController({ video, image, paths, fill, sequence, initialComplete, onAnimationStart, inDialog })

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
      <InkSpeedControl speed={ink.speed} disabled={ink.speedDisabled} onChange={ink.changeSpeed} />
      <InkDrawingFrame {...ink.frame}>
        <InkDrawingSurface {...ink.surface} />
      </InkDrawingFrame>
      <InkViewControls sequence={sequence} views={ink.views} active={ink.exploring} viewerOpen={ink.viewerOpen} />
      <div className={styles.status}>
        <p id={ink.statusId} role="status">{ink.label}</p>
        <span>{ink.duration}</span>
      </div>
      <div className={styles.controls}>
        <Button variant="outline" onClick={ink.replay} disabled={!ink.canReplay}>
          <RotateCcw data-icon="inline-start" aria-hidden="true" />
          Animation
        </Button>
        <InkOriginalControls
          video={video}
          inDialog={inDialog}
          originalVisible={ink.originalVisible}
          status={ink.status}
          showOriginalDisabled={ink.showOriginalDisabled}
          onFinish={ink.finish}
          onShowOriginal={ink.showOriginal}
          onShowViewer={ink.showViewer}
          onShowRecordedViews={ink.showRecordedViews}
          onOriginalButton={ink.setOriginalElement}
        />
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
