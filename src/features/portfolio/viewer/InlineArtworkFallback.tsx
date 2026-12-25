import type { ReactNode } from 'react'
import cn from '@/lib/utils'
import { inlineArtworkStyles } from '../styles'
import type { TattooImage } from '../types'

type InlineArtworkPhotoProps = {
  image: TattooImage
  lazy?: boolean | undefined
}

export const InlineArtworkPhoto = ({
  image,
  lazy
}: InlineArtworkPhotoProps) => (
  <img
    className={inlineArtworkStyles.photo}
    src={image.src}
    alt={image.alt}
    width={image.width}
    height={image.height}
    loading={lazy ? 'lazy' : undefined}
    decoding="async"
    draggable={false}
  />
)

type InlineArtworkPhotoFrameProps = InlineArtworkPhotoProps & {
  recorded: boolean
}

export const InlineArtworkPhotoFrame = ({
  image,
  lazy,
  recorded
}: InlineArtworkPhotoFrameProps) => (
  <>
    <div
      className={`${inlineArtworkStyles.frame} bg-card`}
      data-gallery-frame=""
    >
      <InlineArtworkPhoto image={image} lazy={lazy} />
    </div>
    {recorded && <div className={inlineArtworkStyles.recordedControls} />}
  </>
)

type InlineArtworkFallbackProps = Omit<InlineArtworkPhotoFrameProps, 'lazy'> & {
  preparing?: boolean
  originalAction?: ReactNode
}

const InlineArtworkFallback = ({
  image,
  recorded,
  preparing = false,
  originalAction
}: InlineArtworkFallbackProps) => (
  <div
    data-ink-study={preparing ? '' : undefined}
    data-drawing-state={preparing ? 'preparing' : undefined}
  >
    <div className={inlineArtworkStyles.speed} />
    <InlineArtworkPhotoFrame
      image={image}
      lazy={!preparing}
      recorded={recorded}
    />
    <div className={inlineArtworkStyles.status}>
      {preparing && <p role="status">Preparing drawing</p>}
    </div>
    <div
      className={cn(
        inlineArtworkStyles.actions,
        originalAction && inlineArtworkStyles.actionsWithOriginal
      )}
    >
      {originalAction}
    </div>
  </div>
)

export default InlineArtworkFallback
