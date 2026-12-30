const siteStyles = {
  container: 'mx-auto w-full max-w-7xl px-5 md:px-8 xl:px-10',
  section: 'py-16 md:py-24 xl:py-30',
  heading:
    'font-display text-[clamp(2rem,3.6vw,3.5rem)] leading-tight font-normal tracking-wide uppercase',
  subheading: 'font-display text-2xl/[1.2] font-normal tracking-wide',
  copy: 'max-w-[70ch] text-lg leading-relaxed text-body',
  sectionIntro: 'mb-12 [&_p:not(:first-child)]:mt-4 max-[720px]:mb-8',
  textLink:
    'animated-link-underline inline-flex min-h-11 items-center gap-2 font-label text-xs leading-relaxed text-link transition-colors duration-150 hover:text-foreground',
  brand:
    'inline-flex min-h-11 items-center gap-3 font-display text-2xl font-normal tracking-wide text-foreground [&_img]:size-11 [&_img]:rounded-full [&_img]:bg-primary [&_img]:p-1',
  policy:
    'border border-border p-6 text-base leading-relaxed text-body [&_strong]:font-normal [&_strong]:text-foreground [&_p]:mt-2'
}

export default siteStyles
