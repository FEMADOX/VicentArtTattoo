import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useInView } from 'motion/react'
import * as motion from 'motion/react-m'
import type { KeyboardEvent, RefObject } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useSiteMotionContext } from '@/contexts/useSiteMotion'
import cn from '@/lib/utils'
import siteStyles from '@/styles/site'
import ArtworkDialog from './ArtworkDialog'
import artworks from './data/artworks'
import type { PortfolioWork } from './data/portfolio-works'
import InlineArtworkFallback from './viewer/InlineArtworkFallback'
import TattooDrawReveal from './viewer/TattooDrawReveal'

type ArtworkDrawingProps = {
  artwork: PortfolioWork
  index: number
  onOpen: (index: number, element: HTMLButtonElement) => void
}

const useActivateOnVisible = (ref: RefObject<HTMLDivElement | null>) => {
  const visible = useInView(ref)
  const [activated, setActivated] = useState(false)

  useEffect(() => {
    if (!visible || activated) return

    let timer: number | undefined
    const element = ref.current
    const cancelActivation = () => {
      if (timer === undefined) return
      window.clearTimeout(timer)
      timer = undefined
    }
    const activateWhenSettled = () => {
      cancelActivation()
      if (element?.contains(document.activeElement)) return
      timer = window.setTimeout(() => {
        timer = undefined
        if (!element?.contains(document.activeElement)) setActivated(true)
      }, 0)
    }
    const resumeAfterFocusOut = () => queueMicrotask(activateWhenSettled)

    activateWhenSettled()
    window.addEventListener('scroll', activateWhenSettled, { passive: true })
    element?.addEventListener('focusin', cancelActivation)
    element?.addEventListener('focusout', resumeAfterFocusOut)
    return () => {
      cancelActivation()
      window.removeEventListener('scroll', activateWhenSettled)
      element?.removeEventListener('focusin', cancelActivation)
      element?.removeEventListener('focusout', resumeAfterFocusOut)
    }
  }, [activated, visible, ref])

  return activated
}

const ArtworkDrawing = ({ artwork, index, onOpen }: ArtworkDrawingProps) => {
  const frame = useRef<HTMLDivElement | null>(null)
  const activated = useActivateOnVisible(frame)

  const originalAction = (
    <Button
      variant="outline"
      className="col-span-full row-start-2 [@media(width<=390px)]:row-start-3 hover:cursor-pointer"
      data-gallery-original=""
      aria-haspopup="dialog"
      aria-label={`View original: ${artwork.alt}`}
      onClick={event => onOpen(index, event.currentTarget)}
    >
      View original <ArrowRight size={16} aria-hidden="true" />
    </Button>
  )

  return (
    <div ref={frame} className="min-w-0">
      {activated ? (
        <TattooDrawReveal
          image={artwork}
          video={artwork.video}
          drawingUrl={artwork.drawingUrl}
          inDialog
          inlineGallery
          originalAction={originalAction}
        />
      ) : (
        <InlineArtworkFallback
          image={artwork}
          recorded={Boolean(artwork.video)}
          originalAction={originalAction}
        />
      )}
    </div>
  )
}

type ArtworkCardProps = {
  artwork: PortfolioWork
  index: number
  reveal: ReturnType<typeof useSiteMotionContext>['reveal']
  onOpen: (index: number, element: HTMLButtonElement) => void
}

const ArtworkCard = ({ artwork, index, reveal, onOpen }: ArtworkCardProps) => (
  <motion.article
    {...reveal((index % 2) * 0.08)}
    data-gallery-work={artwork.id}
    className="min-w-0 @container border border-input/40 bg-card"
  >
    <h4 className="px-4 pt-4 pb-3 font-display text-xl font-normal tracking-wide">
      {artwork.title ?? `Piece ${String(artwork.id).padStart(2, '0')}`}
    </h4>
    <ArtworkDrawing artwork={artwork} index={index} onOpen={onOpen} />
  </motion.article>
)

type ArtworkGalleryProps = {
  works?: readonly PortfolioWork[] | undefined
}

const getArtworkDialogBody = (
  artwork: PortfolioWork,
  drawingActive: boolean
) =>
  !artwork.video && !drawingActive ? undefined : (
    <TattooDrawReveal
      key={artwork.id}
      image={artwork}
      video={artwork.video}
      drawingUrl={artwork.drawingUrl}
      playOnMount={drawingActive}
      inDialog
    />
  )

type ArtworkDialogControlsProps = {
  artwork: PortfolioWork
  activeIndex: number
  length: number
  drawingActive: boolean
  enabled: boolean
  onDraw: () => void
  onNavigate: (index: number) => void
}

const ArtworkDialogControls = ({
  artwork,
  activeIndex,
  length,
  drawingActive,
  enabled,
  onDraw,
  onNavigate
}: ArtworkDialogControlsProps) => (
  <div className="grid gap-3">
    {!artwork.video && !drawingActive ? (
      <Button variant="outline" onClick={onDraw} disabled={!enabled}>
        Play drawing
      </Button>
    ) : null}
    <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        className="justify-self-start"
        aria-label="Previous"
        disabled={activeIndex === 0}
        onClick={() => onNavigate(activeIndex - 1)}
      >
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        <span className="hidden min-[360px]:inline [@media(height<=500px)]:hidden">
          Previous
        </span>
      </Button>
      <span className="whitespace-nowrap font-label text-xs text-muted-foreground tabular-nums">
        {activeIndex + 1} / {length}
      </span>
      <Button
        variant="outline"
        size="sm"
        className="justify-self-end"
        aria-label="Next"
        disabled={activeIndex === length - 1}
        onClick={() => onNavigate(activeIndex + 1)}
      >
        <span className="hidden min-[360px]:inline [@media(height<=500px)]:hidden">
          Next
        </span>
        <ArrowRight data-icon="inline-end" aria-hidden="true" />
      </Button>
    </div>
  </div>
)

const ArtworkGallery = ({ works }: ArtworkGalleryProps) => {
  const collection: readonly PortfolioWork[] = works ?? artworks
  const [activeIndex, setActiveIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [drawingActive, setDrawingActive] = useState(false)
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  const triggerCard = useRef<Element | null>(null)
  const movementWorks = collection.filter(work => work.video)
  const stillWorks = collection
    .filter(work => !work.video)
    .sort((a, b) => a.id - b.id)
  const displayCollection = [...movementWorks, ...stillWorks]
  const selected = displayCollection.at(activeIndex)
  const { enabled, reveal } = useSiteMotionContext()

  function openArtwork(index: number, element: HTMLButtonElement) {
    setTrigger(element)
    triggerCard.current = element.closest('[data-gallery-work]')
    setActiveIndex(index)
    setDrawingActive(false)
    setOpen(true)
  }

  function navigate(index: number) {
    setActiveIndex(index)
    setDrawingActive(false)
  }

  function handleArrowKey(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.target instanceof Element &&
      event.target.closest('[role="slider"]')
    )
      return
    if (
      event.key === 'ArrowRight' &&
      activeIndex < displayCollection.length - 1
    ) {
      event.preventDefault()
      navigate(activeIndex + 1)
    } else if (event.key === 'ArrowLeft' && activeIndex > 0) {
      event.preventDefault()
      navigate(activeIndex - 1)
    }
  }

  function close() {
    setOpen(false)
    setDrawingActive(false)
  }

  const cards = displayCollection.map((artwork, index) => (
    <ArtworkCard
      key={artwork.id}
      artwork={artwork}
      index={index}
      reveal={reveal}
      onOpen={openArtwork}
    />
  ))

  const movement = cards.slice(0, movementWorks.length)
  const still = cards.slice(movementWorks.length)
  const body =
    selected && open ? getArtworkDialogBody(selected, drawingActive) : undefined

  return (
    <>
      <div className="grid gap-16 max-[720px]:gap-12">
        <section aria-labelledby="life-movement-heading">
          <h3
            id="life-movement-heading"
            className={cn(siteStyles.heading, 'mb-8 text-2xl')}
          >
            Life movement
          </h3>
          <div className="grid grid-cols-2 items-start gap-10 max-[720px]:grid-cols-1 max-[720px]:gap-12">
            {movement}
          </div>
        </section>
        <section aria-labelledby="still-tattoos-heading">
          <h3
            id="still-tattoos-heading"
            className={cn(siteStyles.heading, 'mb-8 text-2xl')}
          >
            Still tattoos
          </h3>
          <div className="grid grid-cols-3 items-start gap-8 max-[1000px]:grid-cols-2 max-[720px]:grid-cols-1 max-[720px]:gap-6">
            {still}
          </div>
        </section>
      </div>
      {selected && (
        <ArtworkDialog
          title="Original tattoo work"
          image={selected}
          caption={`Piece ${selected.id}: ${selected.title ?? selected.alt}`}
          actions={
            <ArtworkDialogControls
              artwork={selected}
              activeIndex={activeIndex}
              length={displayCollection.length}
              drawingActive={drawingActive}
              enabled={enabled}
              onDraw={() => setDrawingActive(true)}
              onNavigate={navigate}
            />
          }
          open={open}
          onClose={close}
          onKeyDown={handleArrowKey}
          returnFocus={() => {
            const button = trigger?.isConnected
              ? trigger
              : triggerCard.current?.querySelector<HTMLButtonElement>(
                  '[data-gallery-original]'
                )
            button?.focus({ preventScroll: true })
          }}
        >
          {body}
        </ArtworkDialog>
      )}
    </>
  )
}

export default ArtworkGallery
