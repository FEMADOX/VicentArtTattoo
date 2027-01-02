import inlineArtworkStyles from '../../styles'

type DrawingStatusProps = {
  failed: boolean
  requested: boolean
  inlineGallery?: boolean | undefined
}

const DrawingStatus = ({
  failed,
  requested,
  inlineGallery
}: DrawingStatusProps) => {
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

export default DrawingStatus
