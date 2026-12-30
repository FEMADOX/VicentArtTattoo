import { X } from 'lucide-react'
import * as motion from 'motion/react-m'
import type { KeyboardEvent, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@/components/ui/dialog'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'

type ArtworkDialogProps = {
  title: string
  image: { src: string; alt: string; width: number; height: number }
  caption?: string
  children?: ReactNode
  actions?: ReactNode
  open: boolean
  onClose: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void
  returnFocus: () => void
}

const ArtworkDialog = ({
  title,
  image,
  caption = image.alt,
  children,
  actions,
  open,
  onClose,
  onKeyDown,
  returnFocus
}: ArtworkDialogProps) => {
  const { enabled } = useSiteMotionContext()
  return (
    <Dialog
      open={open}
      onOpenChange={next => {
        if (!next) onClose()
      }}
    >
      <DialogContent
        className="h-[min(92dvh,960px)] max-w-4xl grid-rows-[auto_minmax(0,1fr)_auto] gap-4 p-4 sm:p-6 short-landscape:grid-cols-[minmax(0,1fr)_minmax(16rem,0.65fr)] short-landscape:grid-rows-[auto_minmax(0,1fr)] short-landscape:gap-3 short-landscape:p-4"
        showCloseButton={false}
        onKeyDown={onKeyDown}
        onCloseAutoFocus={event => {
          event.preventDefault()
          returnFocus()
        }}
      >
        <div className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:min-h-11 short-landscape:col-span-full short-landscape:min-h-11">
          <DialogTitle>{title}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close dialog">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </div>
        <DialogDescription className="sr-only">
          Explore this tattoo work. Press Escape or use Close dialog to return
          to the page.
        </DialogDescription>
        <div className="relative min-h-0 min-w-0 overflow-y-auto bg-background">
          {children ?? (
            <motion.img
              key={image.src}
              className="absolute inset-0 size-full object-contain"
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              initial={enabled ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: enabled ? 0.15 : 0 }}
            />
          )}
        </div>
        <div className="grid gap-3 short-landscape:self-end">
          <p
            className="min-h-16 text-center font-label text-xs/5 text-muted-foreground"
            aria-live="polite"
          >
            {caption}
          </p>
          {actions ?? (
            <DialogClose asChild>
              <Button variant="outline" className="justify-self-end">
                Close image
              </Button>
            </DialogClose>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ArtworkDialog
