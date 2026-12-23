const inlineArtworkStyles = {
  frame: 'relative aspect-3/4 w-full overflow-hidden border-y border-border',
  photo: 'absolute inset-0 size-full object-contain',
  speed: 'mb-4 min-h-11',
  // Keep a two-line footer track while fitting Reset and the slider in the first row.
  recordedControls:
    'grid grid-rows-[minmax(6rem,auto)_minmax(var(--inline-hint-track,2.5rem),auto)] gap-2 px-4 py-2 sm:grid-rows-[minmax(6.5rem,auto)_minmax(var(--inline-hint-track,2.5rem),auto)] @min-[26rem]:[--inline-hint-track:1.25rem]',
  status:
    'flex min-h-12 items-center justify-between gap-4 px-4 py-1 text-sm/5 text-body [&>span]:whitespace-nowrap [&>span]:text-muted-foreground',
  // Allow the real controls to grow at large text sizes, but reserve both rows on phones.
  actions:
    'grid min-h-15 grid-cols-2 content-start gap-3 px-4 pb-4 [@media(width<=390px)]:min-h-29 [@media(width<=390px)]:grid-cols-1 [&>button]:h-auto [&>button]:min-w-0 [&>button]:px-3 [&>button]:py-1 [&>button]:whitespace-normal [&>button:only-child]:col-span-full',
  actionsWithOriginal:
    'grid-rows-[minmax(2.75rem,auto)_auto] [@media(width<=390px)]:grid-rows-[minmax(2.75rem,auto)_minmax(2.75rem,auto)_auto]'
}

const portfolioStyles = {
  lightbox:
    'h-[min(92dvh,960px)] max-w-4xl grid-rows-[auto_minmax(0,1fr)_auto] gap-4 p-4 sm:p-6 min-[480px]:[@media(height<=500px)]:grid-cols-[minmax(0,1fr)_minmax(16rem,0.65fr)] min-[480px]:[@media(height<=500px)]:grid-rows-[auto_minmax(0,1fr)] min-[480px]:[@media(height<=500px)]:gap-3 min-[480px]:[@media(height<=500px)]:p-4',
  lightboxHeader:
    'grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:min-h-11 min-[480px]:[@media(height<=500px)]:col-span-full min-[480px]:[@media(height<=500px)]:min-h-11',
  lightboxFrame: 'relative min-h-0 min-w-0 overflow-y-auto bg-background',
  lightboxImage: 'absolute inset-0 size-full object-contain',
  lightboxFooter: 'grid gap-3 min-[480px]:[@media(height<=500px)]:self-end',
  lightboxCaption:
    'min-h-16 text-center font-label text-xs/5 text-muted-foreground',
  lightboxControls:
    'grid min-h-11 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2',
  artwork:
    'group/artwork block w-full overflow-hidden border border-border bg-card p-0 text-left text-foreground transition-colors duration-150 hover:border-input focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
  artworkImage: 'aspect-3/4 w-full bg-background object-contain',
  artworkCaption:
    'flex min-h-20 flex-wrap items-center justify-between gap-3 p-4 font-label text-xs text-muted-foreground [&>span:last-child]:flex [&>span:last-child]:items-center [&>span:last-child]:gap-2 [&>span:last-child]:text-foreground'
}

export default portfolioStyles
export { inlineArtworkStyles }
