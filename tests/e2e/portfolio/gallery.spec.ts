import { expect, type Locator, type Page, test } from '@playwright/test'

type GalleryMetrics = {
  cardWidth: number
  cardHeight: number
  frameLeft: number
  frameTop: number
  frameWidth: number
  frameHeight: number
  buttonLeft: number
  buttonTop: number
  buttonWidth: number
  buttonHeight: number
}

const galleryMetricKeys: (keyof GalleryMetrics)[] = [
  'cardWidth',
  'cardHeight',
  'frameLeft',
  'frameTop',
  'frameWidth',
  'frameHeight',
  'buttonLeft',
  'buttonTop',
  'buttonWidth',
  'buttonHeight'
]

const measureGalleryCard = async (card: Locator): Promise<GalleryMetrics> => {
  return await card.evaluate(article => {
    const frame =
      article.querySelector<HTMLElement>('[data-gallery-frame]') ??
      article.querySelector<HTMLImageElement>('img[width][height]')
    const button = article.querySelector<HTMLButtonElement>(
      'button[aria-label^="View original:"]'
    )
    if (!frame || !button)
      throw new Error('Gallery frame or outer View original button is missing')

    const articleBounds = article.getBoundingClientRect()
    const frameBounds = frame.getBoundingClientRect()
    const buttonBounds = button.getBoundingClientRect()
    return {
      cardWidth: articleBounds.width,
      cardHeight: articleBounds.height,
      frameLeft: frameBounds.left - articleBounds.left,
      frameTop: frameBounds.top - articleBounds.top,
      frameWidth: frameBounds.width,
      frameHeight: frameBounds.height,
      buttonLeft: buttonBounds.left - articleBounds.left,
      buttonTop: buttonBounds.top - articleBounds.top,
      buttonWidth: buttonBounds.width,
      buttonHeight: buttonBounds.height
    }
  })
}

const expectGalleryMetricsStable = (
  baseline: GalleryMetrics,
  current: GalleryMetrics,
  label: string
) => {
  for (const key of galleryMetricKeys) {
    expect(
      Math.abs(current[key] - baseline[key]),
      `${label}: ${key} changed by more than 1 CSS px`
    ).toBeLessThanOrEqual(1)
  }
}

const expectThreeByFourFrame = (metrics: GalleryMetrics, label: string) => {
  expect(
    Math.abs(metrics.frameHeight - metrics.frameWidth * (4 / 3)),
    `${label}: frame is not 3:4`
  ).toBeLessThanOrEqual(1)
}

const waitForFonts = async (page: Page) => {
  await page.evaluate(async () => {
    await document.fonts.ready
  })
}

const expectSameRow = async (first: Locator, second: Locator) => {
  const rowOffset = await second.evaluate(
    (secondCard, firstSelector) => {
      const firstCard = document.querySelector<HTMLElement>(firstSelector)
      if (!firstCard) throw new Error('First gallery card is missing')
      return (
        secondCard.getBoundingClientRect().top -
        firstCard.getBoundingClientRect().top
      )
    },
    `[data-gallery-work="${await first.getAttribute('data-gallery-work')}"]`
  )
  expect(
    Math.abs(rowOffset),
    'Neighboring desktop cards left their shared row'
  ).toBeLessThanOrEqual(1)
}

const visitPortfolio = async (page: Page) => {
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
      const viewOriginal = card.getByRole('button', {
        name: /^View original:/
      })
      await expect(viewOriginal).toBeVisible()
      await expect(viewOriginal).toContainText('View original')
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

test('all twelve finished tattoos stay visible without requesting drawing data', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const drawingRequests: string[] = []
  await page.route('**/*-drawing.json', async route => {
    drawingRequests.push(new URL(route.request().url()).pathname)
    await route.continue()
  })
  const portfolio = await visitPortfolio(page)

  for (const id of [9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8]) {
    const card = portfolio.locator(`[data-gallery-work="${id}"]`)
    await card.scrollIntoViewIfNeeded()
    await expect(
      card.locator('[data-ink-study][data-drawing-state="idle"]')
    ).toHaveCount(1)
    await expect(card.locator('[data-ink-state]')).toHaveCount(0)
    await expect(card.locator('[data-gallery-frame] img')).toBeVisible()
    const play = card.getByRole('button', {
      name: 'Play drawing',
      exact: true
    })
    await expect(play).toBeVisible()
    await expect(play).toBeEnabled()
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const id of [1, 9, 12]) {
    const play = portfolio
      .locator(`[data-gallery-work="${id}"]`)
      .getByRole('button', { name: 'Play drawing', exact: true })
    await expect(play).toBeDisabled()
  }
  expect(drawingRequests).toEqual([])
})

test('Play drawing loads and starts only the selected still tattoo', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const portfolio = await visitPortfolio(page)
  const card = portfolio.locator('[data-gallery-work="1"]')
  const neighbor = portfolio.locator('[data-gallery-work="2"]')
  const drawingRequests: string[] = []
  await page.route('**/*-drawing.json', async route => {
    drawingRequests.push(new URL(route.request().url()).pathname)
    await route.continue()
  })

  await card.scrollIntoViewIfNeeded()
  await expect(
    card.locator('[data-ink-study][data-drawing-state="idle"]')
  ).toHaveCount(1)
  await expect(
    neighbor.locator('[data-ink-study][data-drawing-state="idle"]')
  ).toHaveCount(1)
  await expect(portfolio.locator('[data-ink-state]')).toHaveCount(0)
  expect(drawingRequests).toEqual([])
  await card.getByRole('button', { name: 'Play drawing', exact: true }).click()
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
  await expect(neighbor.locator('[data-ink-state]')).toHaveCount(0)
  expect(drawingRequests).toEqual(['/drawings/tattoos/portfolio1-drawing.json'])
})

test('recorded movement hints after desktop hover, leaves cleanly, and stays draggable', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const card = page.locator('#portfolio [data-gallery-work="9"]')
  await card.scrollIntoViewIfNeeded()
  const frame = card.locator('[data-ink-video-frame]')
  await expect(frame).toHaveAttribute('data-video-state', 'ready', {
    timeout: 15_000
  })
  const hint = frame.locator('[data-drag-hint]')
  const bounds = await frame.boundingBox()
  if (!bounds) throw new Error('Recorded tattoo frame is not laid out')
  const dragX = bounds.x + bounds.width / 2
  const dragY = bounds.y + bounds.height / 2
  await page.mouse.move(0, 0)
  await expect(hint).toHaveAttribute('data-visible', 'false')
  await page.mouse.move(dragX, dragY)
  await expect(hint).toHaveAttribute('data-visible', 'true', { timeout: 2_000 })
  await expect(hint).toContainText(/drag left or right/i)
  const openHand = hint.locator('[data-drag-hint-open]')
  const grippingHand = hint.locator('[data-drag-hint-grip]')
  await expect(openHand).toHaveCSS('opacity', '1')
  await expect(grippingHand).toHaveCSS('opacity', '1', { timeout: 1_000 })
  const handIsCentered = () =>
    hint.locator('[data-drag-hint-hand]').evaluate(element => {
      const parent = element.parentElement
      if (!parent) return false
      const hand = element.getBoundingClientRect()
      const row = parent.getBoundingClientRect()
      const open = element.querySelector('[data-drag-hint-open]')
      return (
        open &&
        Number(getComputedStyle(open).opacity) > 0.95 &&
        Math.abs(hand.left + hand.width / 2 - (row.left + row.width / 2)) < 1
      )
    })
  await expect.poll(handIsCentered, { timeout: 2_500 }).toBe(true)
  await page.mouse.move(0, 0)
  await expect(hint).toHaveAttribute('data-visible', 'false')
  await page.mouse.move(dragX, dragY)
  await expect(hint).toHaveAttribute('data-visible', 'true', { timeout: 2_000 })
  await expect(grippingHand).toHaveCSS('opacity', '1', { timeout: 1_000 })
  await expect.poll(handIsCentered, { timeout: 2_500 }).toBe(true)
  await page.waitForTimeout(1_000)
  await expect(hint).toHaveAttribute('data-visible', 'true')
  await expect
    .poll(
      async () =>
        Number(
          await grippingHand.evaluate(
            element => getComputedStyle(element).opacity
          )
        ),
      { intervals: [16, 32, 50], timeout: 1_500 }
    )
    .toBeGreaterThan(0.95)
  await expect.poll(handIsCentered, { timeout: 2_500 }).toBe(true)

  const before = Number(await frame.getAttribute('data-video-position'))
  await page.mouse.down()
  await page.mouse.move(bounds.x + bounds.width * 0.72, dragY, { steps: 4 })
  await page.mouse.up()
  await expect(hint).toHaveAttribute('data-visible', 'false')
  await expect
    .poll(async () => Number(await frame.getAttribute('data-video-position')))
    .not.toBe(before)
})

test('touch hint uses swipe copy, reduced motion stays static, and touch or scroll dismisses it', async ({
  browser,
  page: basePage
}) => {
  await basePage.goto('/')
  const context = await browser.newContext({
    baseURL: new URL(basePage.url()).origin,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 }
  })
  try {
    const page = await context.newPage()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const card = page.locator('#portfolio [data-gallery-work="9"]')
    await card.scrollIntoViewIfNeeded()
    const frame = card.locator('[data-ink-video-frame]')
    await expect(frame).toHaveAttribute('data-video-state', 'ready', {
      timeout: 15_000
    })
    const hint = frame.locator('[data-drag-hint]')
    await expect(hint).toHaveAttribute('data-visible', 'true', {
      timeout: 5_000
    })
    await expect(
      hint.getByText('Swipe left or right', { exact: true })
    ).toBeVisible()
    await expect(hint.locator('[data-drag-hint-open]')).toHaveCSS(
      'opacity',
      '1'
    )
    await expect(hint.locator('[data-drag-hint-grip]')).toHaveCSS(
      'opacity',
      '0'
    )
    await page.waitForTimeout(700)
    await expect(hint.locator('[data-drag-hint-open]')).toHaveCSS(
      'opacity',
      '1'
    )
    await expect(hint.locator('[data-drag-hint-grip]')).toHaveCSS(
      'opacity',
      '0'
    )
    const bounds = await frame.boundingBox()
    if (!bounds) throw new Error('Recorded tattoo frame is not laid out')
    await page.touchscreen.tap(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2
    )
    await expect(hint).toHaveAttribute('data-visible', 'false', {
      timeout: 500
    })
    await expect(hint).toHaveAttribute('data-visible', 'true', {
      timeout: 2_500
    })
    await page.mouse.wheel(0, 2)
    await expect(hint).toHaveAttribute('data-visible', 'false', {
      timeout: 500
    })
  } finally {
    await context.close()
  }
})

test('touch hint runs two swipe cycles then hides after scroll-idle delay', async ({
  browser,
  page: basePage
}) => {
  await basePage.goto('/')
  const context = await browser.newContext({
    baseURL: new URL(basePage.url()).origin,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 }
  })
  try {
    const page = await context.newPage()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const card = page.locator('#portfolio [data-gallery-work="9"]')
    await card.scrollIntoViewIfNeeded()
    const frame = card.locator('[data-ink-video-frame]')
    await expect(frame).toHaveAttribute('data-video-state', 'ready', {
      timeout: 15_000
    })
    const hint = frame.locator('[data-drag-hint]')
    const frameHeight = await frame.evaluate(
      element => element.getBoundingClientRect().height
    )
    await page.evaluate(
      height => window.scrollBy(0, height * 0.55),
      frameHeight
    )
    await page.waitForTimeout(1_700)
    await expect(hint).toHaveAttribute('data-visible', 'false')
    await page.evaluate(
      height => window.scrollBy(0, -height * 0.25),
      frameHeight
    )
    await expect(hint).toHaveAttribute('data-visible', 'true', {
      timeout: 3_000
    })
    const grip = hint.locator('[data-drag-hint-grip]')
    const centeredOpen = () =>
      hint.locator('[data-drag-hint-hand]').evaluate(element => {
        const row = element.parentElement
        if (!row) return false
        const handBounds = element.getBoundingClientRect()
        const rowBounds = row.getBoundingClientRect()
        return (
          Number(
            getComputedStyle(
              element.querySelector('[data-drag-hint-open]') as Element
            ).opacity
          ) > 0.95 &&
          Math.abs(
            handBounds.left +
              handBounds.width / 2 -
              (rowBounds.left + rowBounds.width / 2)
          ) < 1
        )
      })
    await expect(grip).toHaveCSS('opacity', '1', { timeout: 1_200 })
    await expect.poll(centeredOpen, { timeout: 2_000 }).toBe(true)
    await expect(hint).toHaveAttribute('data-visible', 'true')
    await expect(grip).toHaveCSS('opacity', '1', { timeout: 1_500 })
    await expect.poll(centeredOpen, { timeout: 2_000 }).toBe(true)
    await expect(hint).toHaveAttribute('data-visible', 'false', {
      timeout: 1_000
    })
    await expect(hint).toHaveCSS('opacity', '0')
  } finally {
    await context.close()
  }
})

test('a successful touch swipe suppresses hints across recorded tattoos until reload', async ({
  browser,
  page: basePage
}) => {
  await basePage.goto('/')
  const context = await browser.newContext({
    baseURL: new URL(basePage.url()).origin,
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 }
  })
  try {
    const page = await context.newPage()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/')
    const card = page.locator('#portfolio [data-gallery-work="9"]')
    await card.scrollIntoViewIfNeeded()
    const frame = card.locator('[data-ink-video-frame]')
    await expect(frame).toHaveAttribute('data-video-state', 'ready', {
      timeout: 15_000
    })
    const hint = frame.locator('[data-drag-hint]')
    await expect(hint).toHaveAttribute('data-visible', 'true', {
      timeout: 3_000
    })
    await expect(
      hint.getByText('Swipe left or right', { exact: true })
    ).toBeVisible()
    const before = Number(await frame.getAttribute('data-video-position'))
    const bounds = await frame.boundingBox()
    if (!bounds) throw new Error('Recorded tattoo frame is not laid out')
    const touch = await context.newCDPSession(page)
    const x = bounds.x + bounds.width / 2
    const y = bounds.y + bounds.height / 2
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ id: 1, x, y }]
    })
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ id: 1, x: x - 100, y }]
    })
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: []
    })
    await touch.detach()
    await expect(hint).toHaveAttribute('data-visible', 'false', {
      timeout: 500
    })
    await expect
      .poll(async () => Number(await frame.getAttribute('data-video-position')))
      .not.toBe(before)
    const nextCard = page.locator('#portfolio [data-gallery-work="10"]')
    await nextCard.scrollIntoViewIfNeeded()
    const nextFrame = nextCard.locator('[data-ink-video-frame]')
    await expect(nextFrame).toHaveAttribute('data-video-state', 'ready', {
      timeout: 15_000
    })
    await page.waitForTimeout(1_800)
    await expect(
      nextFrame.locator('[data-drag-hint][data-visible="true"]')
    ).toHaveCount(0)

    await page.reload()
    await nextCard.scrollIntoViewIfNeeded()
    await expect(nextFrame).toHaveAttribute('data-video-state', 'ready', {
      timeout: 15_000
    })
    await expect(
      nextFrame.locator('[data-drag-hint][data-visible="true"]')
    ).toHaveCount(1, { timeout: 3_000 })
  } finally {
    await context.close()
  }
})

test('drag hint stays hidden for still photos and drawing mode', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  const portfolio = page.locator('#portfolio')
  const still = portfolio.locator('[data-gallery-work="1"]')
  await still.scrollIntoViewIfNeeded()
  await page.waitForTimeout(3_300)
  await expect(
    still.locator('[data-drag-hint][data-visible="true"]')
  ).toHaveCount(0)

  const movement = portfolio.locator('[data-gallery-work="9"]')
  await movement.scrollIntoViewIfNeeded()
  await expect(movement.locator('[data-ink-video-frame]')).toHaveAttribute(
    'data-video-state',
    'ready',
    { timeout: 15_000 }
  )
  await movement
    .getByRole('button', { name: 'Play drawing', exact: true })
    .click()
  await page.waitForTimeout(3_300)
  await expect(
    movement.locator('[data-drag-hint][data-visible="true"]')
  ).toHaveCount(0)
})

test('an offscreen drawing freezes its stroke and resumes continuously at the chosen speed', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')

  const card = page.locator('#portfolio [data-gallery-work="1"]')
  await card.scrollIntoViewIfNeeded()
  await card.getByRole('button', { name: 'Play drawing', exact: true }).click()
  const drawing = card.locator('[data-ink-study]')
  await expect(drawing).toHaveAttribute('data-ink-state', 'playing', {
    timeout: 15_000
  })
  const speed = drawing.getByRole('slider', { name: 'Drawing speed' })
  await speed.focus()
  await speed.press('End')
  await expect(speed).toHaveAttribute('aria-valuenow', '2')

  const needle = drawing.locator('[data-ink-needle]')
  await expect
    .poll(async () => Number((await needle.getAttribute('data-distance')) ?? 0))
    .toBeGreaterThan(0)
  await card.evaluate(element => {
    const bounds = element.getBoundingClientRect()
    const scroller = document.scrollingElement
    if (!scroller) throw new Error('Page scroll container is unavailable')
    scroller.scrollTop += bounds.bottom + innerHeight
  })
  await expect(card).not.toBeInViewport()
  await page.waitForTimeout(300)
  const state = await needle.evaluate(element => ({
    stroke: element.getAttribute('data-stroke'),
    distance: element.getAttribute('data-distance')
  }))
  if (!state.stroke || !state.distance)
    throw new Error('The drawing needle has no active stroke position')
  await page.waitForTimeout(300)
  await expect(needle).toHaveAttribute('data-stroke', state.stroke)
  await expect(needle).toHaveAttribute('data-distance', state.distance)

  const firstResumedPosition = needle.evaluate(
    element =>
      new Promise<{ stroke: string | null; distance: string | null }>(
        resolve => {
          const observer = new MutationObserver(() => {
            observer.disconnect()
            resolve({
              stroke: element.getAttribute('data-stroke'),
              distance: element.getAttribute('data-distance')
            })
          })
          observer.observe(element, {
            attributes: true,
            attributeFilter: ['data-stroke', 'data-distance']
          })
        }
      )
  )
  await card.scrollIntoViewIfNeeded()
  const resumed = await firstResumedPosition
  expect(resumed.stroke).not.toBeNull()
  expect(resumed.distance).not.toBeNull()
  const resumedStroke = Number(resumed.stroke)
  const pausedStroke = Number(state.stroke)
  expect(resumedStroke).toBeGreaterThanOrEqual(pausedStroke)
  if (resumedStroke === pausedStroke)
    expect(Number(resumed.distance)).toBeGreaterThanOrEqual(
      Number(state.distance)
    )
  await expect(drawing).toHaveAttribute('data-ink-state', 'playing')
  await expect(speed).toHaveAttribute('aria-valuenow', '2')
  await expect
    .poll(async () => {
      const nextStroke = Number(await needle.getAttribute('data-stroke'))
      const nextDistance = Number(await needle.getAttribute('data-distance'))
      return (
        nextStroke > Number(state.stroke) ||
        (nextStroke === Number(state.stroke) &&
          nextDistance > Number(state.distance))
      )
    })
    .toBe(true)
})

test('focusing and blurring gallery controls never starts a drawing', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let drawingRequests = 0
  await page.route('**/*-drawing.json', async route => {
    drawingRequests += 1
    await route.continue()
  })
  await page.goto('/')

  const card = page.locator('#portfolio [data-gallery-work="4"]')
  const play = card.getByRole('button', { name: 'Play drawing', exact: true })
  await card.scrollIntoViewIfNeeded()
  await play.focus()
  await expect(play).toBeFocused()
  await page.waitForTimeout(250)
  expect(drawingRequests).toBe(0)
  await play.evaluate(element => element.blur())
  await page.waitForTimeout(250)
  expect(drawingRequests).toBe(0)
  await expect(
    card.locator('[data-ink-study][data-drawing-state="idle"]')
  ).toHaveCount(1)
  await expect(card.locator('[data-ink-state]')).toHaveCount(0)
})

test('completed strokes stay visible, future strokes stay hidden, and replay resets them', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')

  const card = page.locator('#portfolio [data-gallery-work="1"]')
  await card.scrollIntoViewIfNeeded()
  await card.getByRole('button', { name: 'Play drawing', exact: true }).click()
  const drawing = card.locator('[data-ink-study]')
  await expect(drawing).toHaveAttribute('data-ink-state', 'playing', {
    timeout: 15_000
  })
  const speed = drawing.getByRole('slider', { name: 'Drawing speed' })
  await speed.focus()
  await speed.press('End')
  const strokes = drawing.locator('[data-ink-stroke]')
  await expect(strokes).not.toHaveCount(0)
  const first = drawing.locator('[data-ink-stroke="outline"]').first()
  const completedBeforeSkip = drawing
    .locator('[data-ink-stroke="shading"]')
    .first()
  const future = drawing.locator('[data-ink-stroke="color"]').last()
  const needle = drawing.locator('[data-ink-needle]')

  await expect
    .poll(async () => Number(await needle.getAttribute('data-stroke')))
    .toBeGreaterThan(2)
  await expect(first).toHaveCSS('stroke-dashoffset', '0px')
  await expect(first).toHaveCSS('opacity', '1')
  await expect(completedBeforeSkip).toHaveCSS('stroke-dashoffset', '0px', {
    timeout: 10_000
  })
  await expect(completedBeforeSkip).toHaveCSS('opacity', '1')
  await expect(future).toHaveCSS('opacity', '0')

  await drawing.getByRole('button', { name: 'Skip drawing' }).click()
  await expect(drawing).toHaveAttribute('data-ink-state', 'complete')
  await drawing.getByRole('button', { name: 'Replay drawing' }).click()
  await expect(drawing).toHaveAttribute('data-ink-state', 'playing')
  await expect(first).toHaveCSS('opacity', '1')
  await expect(completedBeforeSkip).toHaveCSS('opacity', '0')
  await expect(future).toHaveCSS('opacity', '0')
  await expect(speed).toHaveAttribute('aria-valuenow', '2')
})

test('still-card geometry stays fixed through a held drawing failure and retry', async ({
  page
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  let drawingRequests = 0
  let resolveHeldRequest!: () => void
  const heldRequest = new Promise<void>(resolve => {
    resolveHeldRequest = resolve
  })
  let releaseHeldRequest!: () => void
  const releaseGate = new Promise<void>(resolve => {
    releaseHeldRequest = resolve
  })
  let retryAllowed = false

  await page.route(
    '**/drawings/tattoos/portfolio1-drawing.json',
    async route => {
      drawingRequests += 1
      if (!retryAllowed) {
        if (drawingRequests === 1) resolveHeldRequest()
        await releaseGate
        if (!retryAllowed) {
          await route.abort('failed')
          return
        }
      }
      await route.continue()
    }
  )

  try {
    await page.goto('/')
    await waitForFonts(page)
    const portfolio = page.locator('#portfolio')
    const card1 = page.locator('#portfolio [data-gallery-work="1"]')
    const card2 = page.locator('#portfolio [data-gallery-work="2"]')

    const poster1 = await measureGalleryCard(card1)
    const poster2 = await measureGalleryCard(card2)
    expectThreeByFourFrame(poster1, 'work 1 poster')
    expectThreeByFourFrame(poster2, 'work 2 poster')
    expectGalleryMetricsStable(
      poster1,
      poster2,
      'work 1 vs work 2 poster baseline'
    )
    await card1.evaluate(element => element.scrollIntoView({ block: 'start' }))
    await expect(card1.locator('[data-drawing-state="idle"]')).toHaveCount(1)
    await expect(card2.locator('[data-drawing-state="idle"]')).toHaveCount(1)
    await expect(portfolio.locator('[data-ink-state]')).toHaveCount(0)
    expect(drawingRequests).toBe(0)
    await card1
      .getByRole('button', { name: 'Play drawing', exact: true })
      .click()
    await expect(card1.locator('[data-drawing-state]')).toHaveAttribute(
      'data-drawing-state',
      'preparing'
    )
    await heldRequest
    await expect(card2.locator('[data-ink-state]')).toHaveCount(0)

    const pending1 = await measureGalleryCard(card1)
    const pending2 = await measureGalleryCard(card2)
    expectGalleryMetricsStable(poster1, pending1, 'work 1 pending drawing')
    expectGalleryMetricsStable(poster2, pending2, 'healthy work 2 ready')
    await expectSameRow(card1, card2)

    releaseHeldRequest()
    await expect(card1.locator('[data-drawing-state]')).toHaveAttribute(
      'data-drawing-state',
      'unavailable',
      { timeout: 20_000 }
    )
    await expect(
      card1.getByRole('button', { name: 'Retry drawing', exact: true })
    ).toBeEnabled()

    const failed1 = await measureGalleryCard(card1)
    const failed2 = await measureGalleryCard(card2)
    expectGalleryMetricsStable(poster1, failed1, 'work 1 drawing failure')
    expectGalleryMetricsStable(
      poster2,
      failed2,
      'healthy work 2 during failure'
    )
    await expectSameRow(card1, card2)

    const failedRequestCount = drawingRequests
    retryAllowed = true
    await card1
      .getByRole('button', { name: 'Retry drawing', exact: true })
      .click()
    await expect
      .poll(() => drawingRequests, { timeout: 20_000 })
      .toBeGreaterThan(failedRequestCount)
    await expect(
      card1.locator('[data-ink-study][data-ink-state]')
    ).toHaveAttribute('data-ink-state', /^(playing|complete)$/, {
      timeout: 20_000
    })
    await expect(
      card1.getByRole('button', { name: 'Skip drawing', exact: true })
    ).toBeVisible()

    const ready1 = await measureGalleryCard(card1)
    const ready2 = await measureGalleryCard(card2)
    expectGalleryMetricsStable(poster1, ready1, 'work 1 successful retry')
    expectGalleryMetricsStable(poster2, ready2, 'healthy work 2 after retry')
    expectThreeByFourFrame(ready1, 'work 1 ready')
    await expectSameRow(card1, card2)
  } finally {
    releaseHeldRequest()
  }
})

test('recorded-media failure and retry preserve mobile card geometry', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })

  let videoRequests = 0
  let retryAllowed = false
  const initialVideoRelease = Promise.withResolvers<'abort' | 'continue'>()
  const retryVideoRelease = Promise.withResolvers<'abort' | 'continue'>()
  const initialVideoIntercepted = Promise.withResolvers<undefined>()
  const retryVideoIntercepted = Promise.withResolvers<undefined>()

  try {
    await page.route('**/videos/tattoos/ghostface-*.mp4', async route => {
      videoRequests += 1
      if (!retryAllowed) {
        initialVideoIntercepted.resolve(undefined)
        if ((await initialVideoRelease.promise) === 'abort')
          await route.abort('failed')
        else await route.continue()
        return
      }
      retryVideoIntercepted.resolve(undefined)
      if ((await retryVideoRelease.promise) === 'abort')
        await route.abort('failed')
      else await route.continue()
    })

    await page.goto('/')
    await waitForFonts(page)
    const card9 = page.locator('#portfolio [data-gallery-work="9"]')
    const card10 = page.locator('#portfolio [data-gallery-work="10"]')
    await expect(card9.locator('[data-gallery-frame]')).toBeAttached()
    await expect(card10.locator('[data-gallery-frame]')).toBeAttached()

    const poster9 = await measureGalleryCard(card9)
    const poster10 = await measureGalleryCard(card10)
    expectThreeByFourFrame(poster9, 'work 9 poster')
    expectThreeByFourFrame(poster10, 'work 10 poster')
    await card9.evaluate(element => element.scrollIntoView({ block: 'start' }))

    const frame9 = card9.locator('[data-video-state]')
    await initialVideoIntercepted.promise
    await expect(frame9).toHaveAttribute('data-video-state', 'loading')
    const initialPending9 = await measureGalleryCard(card9)
    expectGalleryMetricsStable(
      poster9,
      initialPending9,
      'work 9 initial recorded-view load'
    )

    initialVideoRelease.resolve('abort')
    await expect(frame9).toHaveAttribute('data-video-state', 'error', {
      timeout: 20_000
    })
    await frame9.locator('video[data-tattoo-video]').dispatchEvent('loadstart')
    await expect(frame9).toHaveAttribute('data-video-state', 'error')
    await expect(
      card9.getByRole('button', { name: 'Retry recorded views', exact: true })
    ).toBeVisible()
    const failed9 = await measureGalleryCard(card9)
    const failed10 = await measureGalleryCard(card10)
    expectGalleryMetricsStable(poster9, failed9, 'work 9 recorded-view failure')
    expectGalleryMetricsStable(poster10, failed10, 'healthy neighbor work 10')

    const failedRequestCount = videoRequests
    retryAllowed = true
    await card9
      .getByRole('button', { name: 'Retry recorded views', exact: true })
      .click()
    await retryVideoIntercepted.promise
    await expect(frame9).toHaveAttribute('data-video-state', 'loading')
    const retryPending9 = await measureGalleryCard(card9)
    expectGalleryMetricsStable(
      poster9,
      retryPending9,
      'work 9 retry recorded-view load'
    )

    retryVideoRelease.resolve('continue')
    await expect(frame9).toHaveAttribute('data-video-state', 'ready', {
      timeout: 20_000
    })
    await expect(frame9.locator('video[data-tattoo-video]')).toHaveJSProperty(
      'paused',
      true
    )
    await expect
      .poll(() => videoRequests, { timeout: 20_000 })
      .toBeGreaterThan(failedRequestCount)

    const ready9 = await measureGalleryCard(card9)
    expectGalleryMetricsStable(poster9, ready9, 'work 9 successful retry')
    expectThreeByFourFrame(ready9, 'work 9 after retry')

    await card10.evaluate(element => element.scrollIntoView({ block: 'start' }))
    await expect(card10.locator('[data-video-state]')).toHaveAttribute(
      'data-video-state',
      'ready',
      { timeout: 20_000 }
    )
    const ready10 = await measureGalleryCard(card10)
    expectGalleryMetricsStable(poster10, ready10, 'work 10 successful media')
  } finally {
    initialVideoRelease.resolve('abort')
    retryVideoRelease.resolve('continue')
  }
})

test('Play drawing starts a recorded tattoo without losing its recorded views', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let drawingRequests = 0
  await page.route('**/*-drawing.json', async route => {
    drawingRequests += 1
    await route.continue()
  })

  await page.goto('/')
  const card = page.locator('#portfolio [data-gallery-work="9"]')
  await card.scrollIntoViewIfNeeded()
  const drawing = card.locator('[data-ink-study][data-drawing-state]')
  await expect(drawing).toHaveAttribute('data-drawing-state', 'idle')
  await expect(card.locator('[data-video-state]')).toHaveAttribute(
    'data-video-state',
    'ready',
    { timeout: 20_000 }
  )
  expect(drawingRequests).toBe(0)

  await card.getByRole('button', { name: 'Play drawing', exact: true }).click()
  await expect.poll(() => drawingRequests, { timeout: 20_000 }).toBe(1)
  await expect(
    card.getByRole('button', { name: /^(Skip drawing|Replay drawing)$/ })
  ).toBeVisible({ timeout: 20_000 })
  await expect(card.locator('[data-video-state]')).toHaveAttribute(
    'data-video-state',
    'ready'
  )
  await expect(card.locator('video[data-tattoo-video]')).toHaveJSProperty(
    'paused',
    true
  )
})

test('recorded Replay keeps its drawing visible below the sticky header on short screens', async ({
  page
}) => {
  await page.setViewportSize({ width: 568, height: 320 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#portfolio')

  const card = page.locator('#portfolio [data-gallery-work="9"]')
  const play = card.getByRole('button', { name: 'Play drawing', exact: true })
  await play.scrollIntoViewIfNeeded()
  await play.click()
  const drawing = card.locator('[data-ink-study]')
  await expect(drawing).toHaveAttribute(
    'data-ink-state',
    /^(playing|complete)$/,
    { timeout: 20_000 }
  )

  const skip = card.getByRole('button', { name: 'Skip drawing', exact: true })
  await skip.scrollIntoViewIfNeeded()
  await skip.click()
  await expect(drawing).toHaveAttribute('data-ink-state', 'complete')
  const still = card.getByRole('button', {
    name: 'Show still photo',
    exact: true
  })
  await still.scrollIntoViewIfNeeded()
  await still.click()
  const explore = card.getByRole('button', {
    name: 'Explore recorded views',
    exact: true
  })
  await explore.scrollIntoViewIfNeeded()
  await explore.click()
  await expect(card.getByRole('slider', { name: 'Viewing angle' })).toBeEnabled(
    {
      timeout: 20_000
    }
  )

  await card.evaluate(element => element.scrollIntoView({ block: 'end' }))
  const replay = card.getByRole('button', {
    name: 'Replay drawing',
    exact: true
  })
  await replay.click()
  await expect(drawing).toHaveAttribute('data-ink-state', 'playing')
  const frame = card.locator('[data-gallery-frame]')
  const geometry = await frame.evaluate(element => {
    const frameBounds = element.getBoundingClientRect()
    const headerBottom =
      document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
    const visible =
      Math.min(frameBounds.bottom, innerHeight) -
      Math.max(frameBounds.top, headerBottom)
    return {
      top: frameBounds.top,
      headerBottom,
      height: frameBounds.height,
      visible,
      threshold: Math.min(
        frameBounds.height / 4,
        (innerHeight - headerBottom) / 2
      )
    }
  })
  expect(geometry.visible).toBeGreaterThanOrEqual(geometry.threshold - 1)
})

test('drawing failure preserves inline recorded card geometry and photo toggles', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.route(
    '**/videos/tattoos/ghostface-drawing.json',
    async route => await route.abort('failed')
  )

  await page.goto('/')
  await waitForFonts(page)
  const card9 = page.locator('#portfolio [data-gallery-work="9"]')
  const poster = await measureGalleryCard(card9)
  expectThreeByFourFrame(poster, 'work 9 poster before drawing failure')
  await card9.evaluate(element => element.scrollIntoView({ block: 'start' }))
  await expect(card9.locator('[data-drawing-state="idle"]')).toHaveCount(1)
  await expect(card9.locator('[data-ink-state]')).toHaveCount(0)
  await card9.getByRole('button', { name: 'Play drawing', exact: true }).click()

  const study = card9.locator('[data-ink-study][data-drawing-state]')
  await expect(study).toHaveAttribute('data-drawing-state', 'unavailable', {
    timeout: 20_000
  })
  await expect(
    card9.getByRole('status').filter({ hasText: 'Drawing unavailable' })
  ).toBeVisible()
  const unavailable = await measureGalleryCard(card9)
  expectGalleryMetricsStable(poster, unavailable, 'work 9 drawing failure')
  expectThreeByFourFrame(unavailable, 'work 9 drawing unavailable')

  const frame9 = card9.locator('[data-video-state]')
  await expect(frame9).toHaveAttribute('data-video-state', 'ready', {
    timeout: 20_000
  })
  await expect(frame9.locator('video[data-tattoo-video]')).toHaveJSProperty(
    'paused',
    true
  )
  const ready = await measureGalleryCard(card9)
  expectGalleryMetricsStable(
    unavailable,
    ready,
    'work 9 recorded media ready with drawing unavailable'
  )

  await card9
    .getByRole('button', { name: 'Show still photo', exact: true })
    .click()
  await expect(
    card9.getByRole('button', { name: 'Explore recorded views', exact: true })
  ).toBeVisible()
  await expect(card9.locator('[data-video-state]')).toHaveCount(0)
  const originalPhoto = await measureGalleryCard(card9)
  expectGalleryMetricsStable(ready, originalPhoto, 'work 9 original photo')

  await card9
    .getByRole('button', { name: 'Explore recorded views', exact: true })
    .click()
  await expect(frame9).toHaveAttribute('data-video-state', 'ready', {
    timeout: 20_000
  })
  await expect(frame9.locator('video[data-tattoo-video]')).toHaveJSProperty(
    'paused',
    true
  )
  await expect(study).toHaveAttribute('data-drawing-state', 'unavailable')
  const restored = await measureGalleryCard(card9)
  expectGalleryMetricsStable(ready, restored, 'work 9 recorded views restored')
})

test('normal-motion still drawing keeps its dark frame after Skip and restores focus', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const portfolio = await visitPortfolio(page)
  const card = portfolio.locator('[data-gallery-work="1"]')
  const viewOriginal = card.getByRole('button', { name: /^View original:/ })
  await card.evaluate(element => element.scrollIntoView({ block: 'start' }))
  await card.getByRole('button', { name: 'Play drawing', exact: true }).click()

  const study = card.locator('[data-ink-study][data-ink-state]')
  await expect(study).toHaveAttribute('data-ink-state', 'playing', {
    timeout: 20_000
  })
  const frame = card.locator('[data-gallery-frame]')
  const paper = frame.locator(':scope > span')
  await expect(paper).toBeAttached()
  await expect(paper).toHaveJSProperty('hidden', false)
  const playing = await measureGalleryCard(card)

  await card.getByRole('button', { name: 'Skip drawing', exact: true }).click()
  await expect(study).toHaveAttribute('data-ink-state', 'complete')
  await expect(paper).toHaveJSProperty('hidden', true)
  const completed = await measureGalleryCard(card)
  expectGalleryMetricsStable(playing, completed, 'work 1 after Skip drawing')

  const frameColors = await frame.evaluate(element => {
    const probe = document.createElement('div')
    probe.style.backgroundColor = 'var(--card)'
    document.body.append(probe)
    const tokenSurface = getComputedStyle(probe).backgroundColor
    probe.remove()
    return {
      frame: getComputedStyle(element).backgroundColor,
      tokenSurface
    }
  })
  expect(frameColors.frame).toBe(frameColors.tokenSurface)

  await card
    .getByRole('button', { name: 'Replay drawing', exact: true })
    .click()
  await expect(study).toHaveAttribute('data-ink-state', 'playing')
  await expect(paper).toHaveJSProperty('hidden', false)
  const alignedLayers = await frame.evaluate(element => {
    const paperBounds = element
      .querySelector(':scope > span')
      ?.getBoundingClientRect()
    const photoBounds = element
      .querySelector(':scope > img')
      ?.getBoundingClientRect()
    const frameBounds = element.getBoundingClientRect()
    if (!paperBounds || !photoBounds)
      throw new Error('Drawing paper or photograph layer is missing')
    return {
      frame: { width: frameBounds.width, height: frameBounds.height },
      paper: {
        x: paperBounds.x,
        y: paperBounds.y,
        width: paperBounds.width,
        height: paperBounds.height
      },
      photo: {
        x: photoBounds.x,
        y: photoBounds.y,
        width: photoBounds.width,
        height: photoBounds.height
      }
    }
  })
  expectThreeByFourFrame(
    {
      ...completed,
      frameWidth: alignedLayers.frame.width,
      frameHeight: alignedLayers.frame.height
    },
    'work 1 replay'
  )
  for (const key of ['x', 'y', 'width', 'height'] as const) {
    expect(
      Math.abs(alignedLayers.paper[key] - alignedLayers.photo[key])
    ).toBeLessThanOrEqual(1)
  }

  await card.getByRole('button', { name: 'Skip drawing', exact: true }).click()
  await expect(paper).toHaveJSProperty('hidden', true)
  await viewOriginal.click()
  const dialog = page.getByRole('dialog', { name: 'Original tattoo work' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(viewOriginal).toBeFocused()
})
