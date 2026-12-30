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

export default inlineArtworkStyles
