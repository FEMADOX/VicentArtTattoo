import { expect, type Locator, test } from '@playwright/test'

const viewports = [
  { width: 568, height: 320 },
  { width: 320, height: 568 },
  { width: 1440, height: 900 }
] as const

const bounds = async (locator: Locator) => {
  return await locator.evaluate(element => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  })
}

const measure = async (locators: Locator[]) => {
  return await Promise.all(locators.map(bounds))
}

const expectCaptionVisible = async (caption: Locator) => {
  await expect(caption).toBeVisible()
  expect(
    await caption.evaluate(
      element => element.scrollHeight <= element.clientHeight + 1
    )
  ).toBe(true)
}

const expectEbGaramond = async (locator: Locator, description: string) => {
  const family = await locator.evaluate(element =>
    getComputedStyle(element).fontFamily.replace(/["']/g, '')
  )
  expect(family, `${description} must start with EB Garamond`).toMatch(
    /^eb garamond\b/i
  )
  expect(family, `${description} must not use a removed family`).not.toMatch(
    /saira|arial narrow|jetbrains/i
  )
}

for (const viewport of viewports) {
  test(
    'gallery viewer keeps its shell within the viewport while navigating at ' +
      viewport.width +
      'x' +
      viewport.height,
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' })
      const first = page
        .locator('[data-gallery-work="9"]')
        .getByRole('button', { name: /^View original:/ })
      const dialog = page.getByRole('dialog', { name: 'Original tattoo work' })
      const image = dialog.getByRole('img')
      const caption = dialog.locator('p[aria-live="polite"]').last()
      const previous = dialog.getByRole('button', {
        name: 'Previous',
        exact: true
      })
      const next = dialog.getByRole('button', { name: 'Next', exact: true })

      await page.setViewportSize(viewport)
      await page.goto('/')
      await first.click()
      await expect(dialog).toBeVisible()
      await page.evaluate(async () => {
        await document.fonts.ready
      })
      await expect(dialog).toHaveCSS('opacity', '1')
      await expect(image).toHaveCSS('object-fit', 'contain')
      await expect(previous).toBeDisabled()
      await expectEbGaramond(
        dialog.getByRole('heading', { name: 'Original tattoo work' }),
        'viewer title'
      )
      await expectEbGaramond(caption, 'viewer caption')
      await expectEbGaramond(
        dialog.getByRole('button', { name: 'Close dialog' }),
        'viewer close action'
      )

      // Cover every piece once; other viewports only need a layout transition.
      const pieceCount = viewport.width === 320 ? 12 : 2
      let reference: {
        x: number
        y: number
        width: number
        height: number
      } | null = null
      const displayOrder = [9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8]
      for (let piece = 1; piece <= pieceCount; piece += 1) {
        if (piece > 1) await next.click()
        const workId = displayOrder[piece - 1]
        const counter = dialog.getByText(`${piece} / 12`, { exact: true })
        await expect(counter).toBeVisible()
        await expect(caption).toContainText(`Piece ${workId}:`)
        await expectCaptionVisible(caption)
        if (piece === 12) await expect(next).toBeDisabled()

        const [shell, artwork] = await measure([dialog, image])
        expect(artwork.height).toBeGreaterThanOrEqual(150)
        expect(shell.x).toBeGreaterThanOrEqual(0)
        expect(shell.y).toBeGreaterThanOrEqual(0)
        expect(shell.x + shell.width).toBeLessThanOrEqual(viewport.width + 1)
        expect(shell.y + shell.height).toBeLessThanOrEqual(viewport.height + 1)
        if (reference === null) reference = shell
        else expect(shell).toEqual(reference)
      }

      await page.keyboard.press('Escape')
      await expect(dialog).not.toBeVisible()
      await expect(first).toBeFocused()
    }
  )
}

test('recorded artwork preserves original image dimensions and restores its opener', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const recordedCard = page.locator('[data-gallery-work="9"]')
  const galleryTrigger = recordedCard.getByRole('button', {
    name: /^View original:/
  })
  await recordedCard.scrollIntoViewIfNeeded()
  const sourceImage = recordedCard.locator('img').first()
  const width = await sourceImage.getAttribute('width')
  const height = await sourceImage.getAttribute('height')
  expect(width).not.toBeNull()
  expect(height).not.toBeNull()
  await galleryTrigger.click()
  const dialog = page.getByRole('dialog', { name: 'Original tattoo work' })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText('1 / 12', { exact: true })).toBeVisible()
  await dialog
    .getByRole('button', { name: 'Original photo', exact: true })
    .click()
  await page.evaluate(async () => {
    await document.fonts.ready
  })
  await expect(dialog).toHaveCSS('opacity', '1')
  const image = dialog.getByRole('img')
  const caption = dialog.locator('p[aria-live="polite"]').last()
  await expect(
    dialog.getByRole('button', { name: 'Close dialog' })
  ).toBeVisible()
  await expect(image).toHaveCSS('object-fit', 'contain')
  await expect(image).toHaveAttribute('width', width ?? '')
  await expect(image).toHaveAttribute('height', height ?? '')
  await expectCaptionVisible(caption)
  await expectEbGaramond(
    dialog.getByRole('heading', { name: 'Original tattoo work' }),
    'viewer title'
  )
  await expectEbGaramond(caption, 'viewer caption')
  await expectEbGaramond(
    dialog.getByRole('button', { name: 'Close dialog' }),
    'viewer close action'
  )

  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(galleryTrigger).toBeFocused()
})
