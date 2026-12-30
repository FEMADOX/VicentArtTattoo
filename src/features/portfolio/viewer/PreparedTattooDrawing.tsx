import { type ReactElement, type ReactNode, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import cn from '@/lib/utils'
import ArtworkDialog from '../ArtworkDialog'
import inlineArtworkStyles from '../styles'
import type { TattooImage } from '../types'
import type { TattooDrawingData } from '../utils/ink-drawing'
import { parseTattooDrawing } from '../utils/ink-drawing'
import type { TattooVideoConfig } from '../utils/video-view'
import InlineArtworkPhoto from './InlineArtworkPhoto'
import InlineArtworkPhotoFrame from './InlineArtworkPhotoFrame'
import TattooVideoViewer from './TattooVideoViewer'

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
  renderDrawing: (drawing: TattooDrawingData) => ReactElement
}

function usePreparedDrawing(drawingUrl: string, playOnMount: boolean) {
  const [drawing, setDrawing] = useState<TattooDrawingData | null>(null)
  const [failed, setFailed] = useState(false)
  const [request, setRequest] = useState<number | null>(playOnMount ? 0 : null)

  useEffect(() => {
    if (request === null) return
    const controller = new AbortController()
    void fetch(drawingUrl, { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Drawing data is unavailable')
        const data: unknown = await response.json()
        const result = parseTattooDrawing(data)
        if (!controller.signal.aborted) setDrawing(result)
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true)
      })
    return () => controller.abort()
  }, [drawingUrl, request])

  function requestDrawing() {
    setFailed(false)
    setRequest(value => (value ?? -1) + 1)
  }

  return { drawing, failed, requested: request !== null, requestDrawing }
}

type PreparedDrawingPhotoProps = {
  image: TattooImage
  video?: TattooVideoConfig | undefined
  originalVisible: boolean
  enabled: boolean
  complete: boolean
  inlineGallery?: boolean | undefined
}

const PreparedDrawingPhoto = ({
  image,
  video,
  originalVisible,
  enabled,
  complete,
  inlineGallery
}: PreparedDrawingPhotoProps) => {
  const photograph = inlineGallery ? (
    <InlineArtworkPhoto image={image} />
  ) : (
    <img
      className="block h-auto w-full border border-border bg-card object-contain"
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      draggable={false}
    />
  )
  if (video && !originalVisible)
    return (
      <TattooVideoViewer
        video={video}
        image={image}
        complete={complete}
        resetKey={0}
        reducedMotion={!enabled}
        inlineGallery={inlineGallery}
      >
        {photograph}
      </TattooVideoViewer>
    )
  return inlineGallery ? (
    <InlineArtworkPhotoFrame image={image} recorded={Boolean(video)} />
  ) : (
    <div className="relative">{photograph}</div>
  )
}

type PreparedDrawingStatusProps = {
  failed: boolean
  requested: boolean
  inlineGallery?: boolean | undefined
}

const PreparedDrawingStatus = ({
  failed,
  requested,
  inlineGallery
}: PreparedDrawingStatusProps) => {
  const label = failed
    ? 'Drawing unavailable. The original photograph is still available.'
    : requested
      ? 'Preparing drawing'
      : 'Finished tattoo'
  return (
    <p
      className={
        inlineGallery ? inlineArtworkStyles.status : 'py-4 text-base text-body'
      }
      role="status"
    >
      {label}
    </p>
  )
}

type PreparedDrawingPhotoToggleProps = {
  inDialog: boolean
  video?: TattooVideoConfig | undefined
  originalVisible: boolean
  onChange: (visible: boolean) => void
}

const PreparedDrawingPhotoToggle = ({
  inDialog,
  video,
  originalVisible,
  onChange
}: PreparedDrawingPhotoToggleProps) => {
  if (!inDialog || !video) return null
  return (
    <Button variant="outline" onClick={() => onChange(!originalVisible)}>
      {originalVisible ? 'Explore recorded views' : 'Original photo'}
    </Button>
  )
}

type PreparedDrawingRetryProps = {
  failed: boolean
  requested: boolean
  enabled: boolean
  onRetry: () => void
}

const PreparedDrawingRetry = ({
  failed,
  requested,
  enabled,
  onRetry
}: PreparedDrawingRetryProps) => {
  if (requested && !failed) return null
  return (
    <Button variant="outline" onClick={onRetry} disabled={!enabled}>
      {failed ? 'Retry drawing' : 'Play drawing'}
    </Button>
  )
}

type OutsideOriginalPhotoProps = {
  inDialog: boolean
  image: TattooImage
  originalElement: HTMLButtonElement | null
  onOriginalButton: (element: HTMLButtonElement | null) => void
  viewerOpen: boolean
  onOpen: () => void
  onClose: () => void
}

const OutsideOriginalPhoto = ({
  inDialog,
  image,
  originalElement,
  onOriginalButton,
  viewerOpen,
  onOpen,
  onClose
}: OutsideOriginalPhotoProps) => {
  if (inDialog) return null
  return (
    <>
      <Button ref={onOriginalButton} variant="outline" onClick={onOpen}>
        Original photo
      </Button>
      <ArtworkDialog
        title="Original photograph"
        image={image}
        open={viewerOpen}
        onClose={onClose}
        returnFocus={() => originalElement?.focus({ preventScroll: true })}
      />
    </>
  )
}

type PreparedDrawingViewProps = {
  image: TattooImage
  video?: TattooVideoConfig | undefined
  inDialog: boolean
  failed: boolean
  requested: boolean
  complete: boolean
  enabled: boolean
  onRetry: () => void
  inlineGallery?: boolean | undefined
  originalAction?: ReactNode
}

const PreparedDrawingView = ({
  image,
  video,
  inDialog,
  failed,
  requested,
  complete,
  enabled,
  onRetry,
  inlineGallery,
  originalAction
}: PreparedDrawingViewProps) => {
  const [originalVisible, setOriginalVisible] = useState(false)
  const [viewerOpen, setViewerOpen] = useState(false)
  const [originalElement, setOriginalElement] =
    useState<HTMLButtonElement | null>(null)
  const actions = (
    <>
      <PreparedDrawingPhotoToggle
        inDialog={inDialog}
        video={video}
        originalVisible={originalVisible}
        onChange={setOriginalVisible}
      />
      <PreparedDrawingRetry
        failed={failed}
        requested={requested}
        enabled={enabled}
        onRetry={onRetry}
      />
    </>
  )
  return (
    <div
      data-ink-study=""
      data-ink-video={video?.sources.at(-1)?.src}
      data-drawing-state={
        failed ? 'unavailable' : requested ? 'preparing' : 'idle'
      }
    >
      {inlineGallery && <div className={inlineArtworkStyles.speed} />}
      <PreparedDrawingPhoto
        image={image}
        video={video}
        originalVisible={originalVisible}
        enabled={enabled}
        complete={complete}
        inlineGallery={inlineGallery}
      />
      <PreparedDrawingStatus
        failed={failed}
        requested={requested}
        inlineGallery={inlineGallery}
      />
      {inlineGallery ? (
        <div
          className={cn(
            inlineArtworkStyles.actions,
            originalAction && inlineArtworkStyles.actionsWithOriginal
          )}
        >
          {actions}
          {originalAction}
        </div>
      ) : (
        actions
      )}
      <OutsideOriginalPhoto
        inDialog={inDialog}
        image={image}
        originalElement={originalElement}
        onOriginalButton={setOriginalElement}
        viewerOpen={viewerOpen}
        onOpen={() => setViewerOpen(true)}
        onClose={() => setViewerOpen(false)}
      />
    </div>
  )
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

  if (drawing) return renderDrawing(drawing)

  return (
    <PreparedDrawingView
      image={image}
      video={video}
      inDialog={inDialog}
      inlineGallery={inlineGallery}
      originalAction={originalAction}
      failed={failed}
      requested={requested}
      complete={!playOnMount || failed || !enabled}
      enabled={enabled}
      onRetry={retryDrawing}
    />
  )
}

export default PreparedTattooDrawing
