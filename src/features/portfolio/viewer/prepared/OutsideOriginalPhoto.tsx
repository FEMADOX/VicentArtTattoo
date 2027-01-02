import { Button } from '@/components/ui/button'
import ArtworkDialog from '../../ArtworkDialog'
import type { TattooImage } from '../../types'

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

export default OutsideOriginalPhoto
