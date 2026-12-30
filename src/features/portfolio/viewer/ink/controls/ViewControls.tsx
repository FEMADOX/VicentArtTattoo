import { useId } from 'react'
import Slider from '@/components/ui/slider'
import type { TattooViewSequence } from '@/features/portfolio/utils/ink-views'
import type useTattooViews from '../../hooks/useTattooViews'

type Views = Pick<
  ReturnType<typeof useTattooViews>,
  'index' | 'ready' | 'error' | 'select'
>

const instructions = (views: Views, active: boolean) => {
  if (views.error) return views.error
  if (!views.ready)
    return 'Preparing other views. The original photograph remains available.'
  if (!active)
    return 'Other views will be available after the drawing finishes.'
  return 'Drag or use the Viewing angle slider to explore.'
}

type ViewControlsProps = {
  sequence: TattooViewSequence | undefined
  views: Views
  active: boolean
  viewerOpen: boolean
}

export const ViewControls = ({
  sequence,
  views,
  active,
  viewerOpen
}: ViewControlsProps) => {
  const id = useId()
  if (!sequence) return null
  return (
    <div className="mt-4 flex flex-col gap-2">
      <div className="mb-4 flex flex-wrap items-center gap-3 font-label text-xs text-body">
        <span id={id}>Viewing angle</span>
        <Slider
          className="min-w-0 flex-1"
          aria-labelledby={id}
          min={0}
          max={Math.max(1, sequence.frames.length - 1)}
          step={1}
          value={[views.index]}
          onValueChange={values => views.select(values[0])}
          disabled={!active || !views.ready || viewerOpen}
          aria-valuetext={`View ${views.index + 1} of ${sequence.frames.length}`}
        />
        <span aria-hidden="true" className="min-w-12 text-right tabular-nums">
          {views.index + 1} / {sequence.frames.length}
        </span>
      </div>
      <p
        className="font-label text-xs text-muted-foreground"
        aria-live="polite"
        data-ink-views-status=""
      >
        {instructions(views, active)}
      </p>
    </div>
  )
}
