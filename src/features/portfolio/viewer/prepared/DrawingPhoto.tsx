import { lazy, Suspense } from 'react'
import type { TattooImage } from '../../types'
import type { TattooVideoConfig } from '../../utils/video-view'
import InlineArtworkPhoto from '../InlineArtworkPhoto'
import InlineArtworkPhotoFrame from '../InlineArtworkPhotoFrame'

const TattooVideoViewer = lazy(() => import('../TattooVideoViewer'))

type DrawingPhotoProps = {
  image: TattooImage
  video?: TattooVideoConfig | undefined
  originalVisible: boolean
  enabled: boolean
  complete: boolean
  inlineGallery?: boolean | undefined
}

const DrawingPhoto = ({
  image,
  video,
  originalVisible,
  enabled,
  complete,
  inlineGallery
}: DrawingPhotoProps) => {
  const photograph = inlineGallery ? (
    <InlineArtworkPhoto image={image} lazy />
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
      <Suspense
        fallback={
          inlineGallery ? (
            <InlineArtworkPhotoFrame image={image} recorded lazy />
          ) : (
            photograph
          )
        }
      >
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
      </Suspense>
    )
  return inlineGallery ? (
    <InlineArtworkPhotoFrame image={image} recorded={Boolean(video)} lazy />
  ) : (
    <div className="relative">{photograph}</div>
  )
}

export default DrawingPhoto
