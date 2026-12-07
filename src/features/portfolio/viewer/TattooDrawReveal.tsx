import { lazy, Suspense } from 'react'
import type { TattooDrawingData } from '../utils/ink-drawing'
import PreparedTattooDrawing from './PreparedTattooDrawing'
import type { InkDrawingProps } from './types'

const InkDrawing = lazy(async () => await import('./InkDrawing'))

type PreparedTattooDrawingProps = Omit<InkDrawingProps, 'paths' | 'fill'> & {
  drawingUrl: string
  playOnMount?: boolean | undefined
}

type TattooDrawRevealProps = InkDrawingProps | PreparedTattooDrawingProps

const TattooDrawReveal = (props: TattooDrawRevealProps) => {
  const fallback = (
    <div data-ink-study="" data-drawing-state="preparing">
      <img
        className="block h-auto w-full object-contain"
        src={props.image.src}
        alt={props.image.alt}
        width={props.image.width}
        height={props.image.height}
      />
      <p role="status">Preparing drawing</p>
    </div>
  )
  if ('drawingUrl' in props) {
    const playOnMount = props.playOnMount ?? true
    return (
      <PreparedTattooDrawing
        {...props}
        renderDrawing={(drawing: TattooDrawingData) => (
          <Suspense fallback={fallback}>
            <InkDrawing
              key={JSON.stringify([
                props.image,
                drawing.paths,
                drawing.fill,
                props.sequence,
                playOnMount && props.initialComplete
              ])}
              image={props.image}
              paths={drawing.paths}
              fill={drawing.fill}
              sequence={props.sequence}
              video={props.video}
              initialComplete={playOnMount && props.initialComplete}
              onAnimationStart={props.onAnimationStart}
              inDialog={props.inDialog}
            />
          </Suspense>
        )}
      />
    )
  }

  return (
    <Suspense fallback={fallback}>
      <InkDrawing
        key={JSON.stringify([
          props.image,
          props.paths,
          props.fill,
          props.sequence,
          props.initialComplete
        ])}
        {...props}
      />
    </Suspense>
  )
}

export default TattooDrawReveal
