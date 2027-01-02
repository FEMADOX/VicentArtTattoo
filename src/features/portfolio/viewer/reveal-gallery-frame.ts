export const revealGalleryFrame = (button: HTMLButtonElement) => {
  const frame = button
    .closest('[data-ink-study]')
    ?.querySelector('[data-gallery-frame]')
  if (!frame) return

  const { top, bottom, height } = frame.getBoundingClientRect()
  const viewportEnd = window.innerHeight
  const viewportStart =
    Number.parseFloat(
      getComputedStyle(document.documentElement).scrollPaddingTop
    ) || 0
  const visible = Math.min(bottom, viewportEnd) - Math.max(top, viewportStart)
  const threshold = Math.min(height / 4, (viewportEnd - viewportStart) / 2)
  if (visible < threshold)
    void frame.scrollIntoView({ block: 'center', behavior: 'instant' })
}
