import type { ReactNode } from 'react'
import cn from '@/lib/utils'
import inlineArtworkStyles from '../styles'
import InlineArtworkPhotoFrame from './InlineArtworkPhotoFrame'
import type { InlineArtworkPhotoFrameProps } from './types'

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
