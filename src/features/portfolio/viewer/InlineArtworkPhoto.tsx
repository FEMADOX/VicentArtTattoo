import inlineArtworkStyles from '../styles'
import type { InlineArtworkPhotoProps } from './types'

const InlineArtworkPhoto = ({ image, lazy }: InlineArtworkPhotoProps) => (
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

export default InlineArtworkPhoto
