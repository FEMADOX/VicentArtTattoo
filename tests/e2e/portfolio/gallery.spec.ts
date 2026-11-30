import { expect, type Page, test } from '@playwright/test'

async function visitPortfolio(page: Page) {
  await page.goto('/#portfolio')
  return page.locator('#portfolio')
}

test('portfolio separates movement studies from still tattoos in responsive grids', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const portfolio = await visitPortfolio(page)
  const movement = portfolio.getByRole('region', { name: 'Life movement' })
  const still = portfolio.getByRole('region', { name: 'Still tattoos' })
  const movementCards = movement.locator('[data-gallery-work]')
  const stillCards = still.locator('[data-gallery-work]')
  const movementGrid = movement.locator(':scope > div.grid')
  const stillGrid = still.locator(':scope > div.grid')

  await expect(movement).toBeVisible()
  await expect(still).toBeVisible()
  expect(
    await movementCards.evaluateAll(cards =>
      cards.map(card => card.getAttribute('data-gallery-work'))
    )
  ).toEqual(['9', '10', '11', '12'])
  expect(
    await stillCards.evaluateAll(cards =>
      cards.map(card => card.getAttribute('data-gallery-work'))
    )
  ).toEqual(['1', '2', '3', '4', '5', '6', '7', '8'])

  for (const cards of [movementCards, stillCards]) {
    for (const card of await cards.all()) {
      await expect(
        card.getByRole('button', { name: /^View original:/ })
      ).toBeVisible()
    }
  }

  for (const viewport of [
    { width: 1440, movementColumns: 2, stillColumns: 3 },
    { width: 390, movementColumns: 1, stillColumns: 1 }
  ]) {
    await page.setViewportSize({ width: viewport.width, height: 900 })
    expect(
      await movementGrid.evaluate(
        grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length
      )
    ).toBe(viewport.movementColumns)
    expect(
      await stillGrid.evaluate(
        grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length
      )
    ).toBe(viewport.stillColumns)
  }
})

test('every work card mounts its inline tattoo drawing when it enters view', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const portfolio = await visitPortfolio(page)

  for (const id of [9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const card = portfolio.locator(`[data-gallery-work="${id}"]`)
    await card.scrollIntoViewIfNeeded()
    await expect(card.locator('[data-ink-study]')).toBeAttached()
  }
})

test('a still tattoo starts drawing while its photo is in the viewport', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const portfolio = await visitPortfolio(page)
  const card = portfolio.locator('[data-gallery-work="1"]')

  await card.scrollIntoViewIfNeeded()
  const drawing = card.locator('[data-ink-study]')
  const frame = drawing.locator('svg[aria-hidden="true"][focusable="false"]')
  const needle = frame.locator('[data-ink-needle]')

  await expect(frame).toBeInViewport({ timeout: 15_000 })
  await expect
    .poll(
      async () => Number((await needle.getAttribute('data-distance')) ?? 0),
      { timeout: 10000 }
    )
    .toBeGreaterThan(0)
})
