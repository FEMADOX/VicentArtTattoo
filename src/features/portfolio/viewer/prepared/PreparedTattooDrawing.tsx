import {
  type ReactElement,
  type ReactNode,
  useCallback,
  useRef,
  useState
} from 'react'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import type { TattooImage } from '../../types'
import type { TattooDrawingData } from '../../utils/ink-drawing'
import type { TattooVideoConfig } from '../../utils/video-view'
import usePreparedDrawing from '../hooks/usePreparedDrawing'
import DrawingView from './DrawingView'

type PreparedTattooDrawingProps = {
  image: TattooImage
  drawingUrl: string
  video?: TattooVideoConfig | undefined
  initialComplete?: boolean | undefined
  onAnimationStart?: (() => void) | undefined
  playOnMount?: boolean | undefined
  inDialog?: boolean | undefined
  inlineGallery?: boolean | undefined
  originalAction?: ReactNode
  renderDrawing: (
    drawing: TattooDrawingData,
    options: {
      speed: number
      focusControls: (controls: HTMLFieldSetElement | null) => void
      fallback: ReactElement
    }
  ) => ReactElement
}

const PreparedTattooDrawing = ({
  image,
  video,
  drawingUrl,
  playOnMount = true,
  inDialog = false,
  inlineGallery,
  originalAction,
  renderDrawing
}: PreparedTattooDrawingProps) => {
  const {
    drawing,
    failed,
    requested,
    requestDrawing: retryDrawing
  } = usePreparedDrawing(drawingUrl, playOnMount)
  const { enabled } = useSiteMotionContext()
  const [speed, setSpeed] = useState(1)
  const playButton = useRef<HTMLButtonElement | null>(null)
  const returnFocus = useRef(false)
  const onPlayButton = useCallback((button: HTMLButtonElement | null) => {
    if (!button && playButton.current === document.activeElement)
      returnFocus.current = true
    playButton.current = button
  }, [])
  const focusControls = useCallback((controls: HTMLFieldSetElement | null) => {
    if (!controls || !returnFocus.current) return
    returnFocus.current = false
    if (document.activeElement === document.body)
      controls.focus({ preventScroll: true })
  }, [])
  const preview = (
    <DrawingView
      image={image}
      video={video}
      inDialog={inDialog}
      inlineGallery={inlineGallery}
      originalAction={originalAction}
      failed={failed}
      requested={requested}
      complete={
        (!playOnMount && (!inlineGallery || !requested)) || failed || !enabled
      }
      enabled={enabled}
      speed={speed}
      onSpeedChange={values => setSpeed(values[0] ?? 1)}
      onPlayButton={onPlayButton}
      onRetry={retryDrawing}
    />
  )
  return drawing
    ? renderDrawing(drawing, { speed, focusControls, fallback: preview })
    : preview
}

export default PreparedTattooDrawing
