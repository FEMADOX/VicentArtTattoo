import inlineArtworkStyles from '../styles'
import InlineArtworkPhoto from './InlineArtworkPhoto'
import type { InlineArtworkPhotoFrameProps } from './types'

const InlineArtworkPhotoFrame = ({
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

export default InlineArtworkPhotoFrame
