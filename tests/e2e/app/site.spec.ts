import { expect, type Locator, type Page, test } from '@playwright/test'

const widths = [320, 768, 1440] as const
const typographyWidths = [320, 721, 768, 901, 1440] as const

const heroContactName = 'Contact the artist'
const artistPortraitName = 'Vicent working on a tattoo in his studio.'
const removedFontFamilies = /saira|arial narrow|jetbrains/i

const centerX = (rect: { x: number; width: number }) => {
  return rect.x + rect.width / 2
}

const prepareHero = async (page: Page, width: number, height: number) => {
  await page.setViewportSize({ width, height })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(async () => {
    await document.fonts.ready
    const image = document.querySelector<HTMLImageElement>(
      '#home img[alt*="Vicent working" i]'
    )
    if (!image) throw new Error('Hero artist photograph is missing')
    const logo = document.querySelector<HTMLImageElement>('#home img[alt=""]')
    if (!logo) throw new Error('Decorative studio logo is missing')
    await Promise.all([image.decode(), logo.decode()])
  })
}

const readHeroGeometry = async (page: Page) => {
  return page.evaluate(() => {
    const rect = (element: Element) => {
      const { x, y, width, height, right, bottom } =
        element.getBoundingClientRect()
      return { x, y, width, height, right, bottom }
    }
    const required = (selector: string) => {
      const element = document.querySelector(selector)
      if (!element)
        throw new Error(`Missing hero measurement element: ${selector}`)
      return element
    }
    const banner = required('header')
    const contact = required('#home a[href="#contact"]')
    const viewport = {
      width: document.documentElement.clientWidth,
      height: window.innerHeight
    }
    const portrait = required('#home img[alt*="Vicent working" i]')
    return {
      viewport,
      scrollY: window.scrollY,
      hero: rect(required('#home')),
      banner: rect(banner),
      contact: rect(contact),
      explore: rect(required('#home a[href="#portfolio"]')),
      image: rect(portrait),
      logo: rect(required('#home img[alt=""]')),
      title: rect(required('#home h1')),
      copy: Array.from(document.querySelectorAll('#home p'), rect)
    }
  })
}

test('mobile hero geometry stays stable when the browser viewport expands at 360px', async ({
  page
}) => {
  await prepareHero(page, 360, 688)
  const shortViewport = await readHeroGeometry(page)

  await page.setViewportSize({ width: 360, height: 738 })
  await page.evaluate(
    () =>
      new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  )
  const expandedViewport = await readHeroGeometry(page)

  expect(expandedViewport.viewport).toEqual({ width: 360, height: 738 })
  expect(expandedViewport.scrollY).toBe(shortViewport.scrollY)
  expect(expandedViewport.hero).toEqual(shortViewport.hero)
  expect(expandedViewport.banner).toEqual(shortViewport.banner)
  expect(expandedViewport.contact).toEqual(shortViewport.contact)
  expect(expandedViewport.explore).toEqual(shortViewport.explore)
  expect(expandedViewport.image).toEqual(shortViewport.image)
  expect(expandedViewport.logo).toEqual(shortViewport.logo)
  expect(expandedViewport.title).toEqual(shortViewport.title)
  expect(expandedViewport.copy).toEqual(shortViewport.copy)
})

test('mobile hero portrait is capped by the small viewport height on short phones', async ({
  page
}) => {
  await prepareHero(page, 390, 650)
  const geometry = await readHeroGeometry(page)

  expect(geometry.image.width).toBeLessThanOrEqual(44.5 * 6.5 + 0.5)
  expect(geometry.contact.bottom).toBeLessThanOrEqual(650)
})

const expectOneHeroContact = async (page: Page) => {
  const contact = page
    .locator('#home')
    .getByRole('link', { name: heroContactName, exact: true })
  await expect(contact).toHaveCount(1)
  await expect(contact).toBeVisible()
  await expect(contact).toHaveAttribute('href', '#contact')
  return contact
}

const expectHeroContent = async (page: Page) => {
  const hero = page.locator('#home')
  const portrait = page.getByRole('img', { name: artistPortraitName })
  const title = hero.getByRole('heading', { level: 1, name: 'VicentArt' })
  const explore = hero.getByRole('link', {
    name: 'Explore the portfolio',
    exact: true
  })

  await expect(hero).toHaveAttribute('aria-label', 'VicentArt tattoo artist')
  await expect(portrait).toBeVisible()
  await expect(title).toBeVisible()
  await expect(
    hero.getByText(/Tattoo artist.*New Port Richey, Florida/)
  ).toBeVisible()
  await expect(
    hero.getByText('Contact the artist to discuss your idea.', { exact: true })
  ).toBeVisible()
  await expect(explore).toBeVisible()
  await expect(explore).toHaveAttribute('href', '#portfolio')
  await expect(hero.locator('img[alt=""]')).toHaveCount(1)
  await expect(hero.getByRole('img')).toHaveCount(1)

  return { portrait, explore }
}

const expectNoOverflow = async (page: Page) => {
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth
    )
  ).toBeLessThanOrEqual(1)
}

const expectEbGaramond = async (locator: Locator, description: string) => {
  const family = await locator.evaluate(element =>
    getComputedStyle(element).fontFamily.replace(/["']/g, '')
  )
  expect(family, `${description} must start with EB Garamond`).toMatch(
    /^eb garamond\b/i
  )
  expect(family, `${description} must not use a removed family`).not.toMatch(
    removedFontFamilies
  )
}

const expectFocusTrap = async (page: Page, dialog: Locator) => {
  for (let index = 0; index < 10; index += 1) {
    await page.keyboard.press('Tab')
    expect(
      await dialog.evaluate(element => element.contains(document.activeElement))
    ).toBe(true)
  }
}

test('hovering the portrait reveals a clickable animation control above the mobile overlap', async ({
  page
}) => {
  await prepareHero(page, 748, 899)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const hero = page.locator('#home')
  const portrait = hero.getByRole('img', { name: artistPortraitName })
  const button = hero.getByRole('button', { name: /^(Pause|Play) animation$/ })
  const states = () =>
    hero
      .locator('[data-artist-motion]')
      .evaluate(layer =>
        layer
          .getAnimations({ subtree: true })
          .map(animation => animation.playState)
      )

  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS('opacity', '0')
  await portrait.hover()
  await expect(button).toHaveCSS('opacity', '1')
  await button.click()
  await expect(button).toHaveAccessibleName('Play animation')
  await expect.poll(states).toEqual(['paused', 'paused', 'paused'])
  await page.mouse.move(0, 0)
  await expect(button).toHaveCSS('opacity', '0')
  await portrait.hover()
  await expect.poll(states).toEqual(['paused', 'paused', 'paused'])
  await button.click()
  await expect.poll(states).toEqual(['running', 'running', 'running'])
})

test('artist motion can be paused with the keyboard and stops offscreen', async ({
  page
}) => {
  await prepareHero(page, 1440, 900)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const hero = page.locator('#home')
  const motion = hero.locator('[data-artist-motion]')
  const runningAnimations = () =>
    motion.evaluate(
      element =>
        element
          .getAnimations({ subtree: true })
          .filter(animation => animation.playState === 'running').length
    )

  await expect(motion).toHaveAttribute('aria-hidden', 'true')
  await expect.poll(runningAnimations).toBeGreaterThan(0)
  const pause = hero.getByRole('button', {
    name: 'Pause animation',
    exact: true
  })
  await pause.focus()
  await pause.press('Enter')
  const play = hero.getByRole('button', {
    name: 'Play animation',
    exact: true
  })
  await expect(play).toBeFocused()
  await expect.poll(runningAnimations).toBe(0)
  await play.press('Enter')
  await expect(pause).toBeFocused()
  await expect.poll(runningAnimations).toBeGreaterThan(0)

  await page.locator('#contact').scrollIntoViewIfNeeded()
  await expect(hero).not.toBeInViewport()
  await expect.poll(runningAnimations).toBe(0)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(runningAnimations).toBeGreaterThan(0)
})

for (const width of [390, 1440]) {
  test(`artist motion preserves the accessible static portrait and geometry at ${width}px`, async ({
    page
  }) => {
    await prepareHero(page, width, 900)
    const hero = page.locator('#home')
    const portrait = hero.getByRole('img', { name: artistPortraitName })
    const staticGeometry = await readHeroGeometry(page)
    const expectStaticPortrait = async () => {
      await expect(portrait).toBeVisible()
      await expect(hero.getByRole('img')).toHaveCount(1)
      await expect(hero.locator('[data-artist-motion]')).toHaveCount(0)
      await expect(
        hero.getByRole('button', { name: /^(Pause|Play) animation$/ })
      ).toHaveCount(0)
      await expect
        .poll(() => portrait.evaluate(image => image.getAnimations().length))
        .toBe(0)
    }

    await expectStaticPortrait()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(hero.locator('[data-artist-motion]')).toHaveCount(1)
    await expect(portrait).toBeVisible()
    await expect(hero.getByRole('img')).toHaveCount(1)
    await expect.poll(() => readHeroGeometry(page)).toEqual(staticGeometry)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expectStaticPortrait()
    await expect.poll(() => readHeroGeometry(page)).toEqual(staticGeometry)
  })
}

for (const width of widths) {
  test(`public website retains layout and image proportions at ${width}px`, async ({
    page
  }, testInfo) => {
    const errors: string[] = []
    page.on('pageerror', error => errors.push(error.message))
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('#main-content')).toBeVisible()
    await expect(page.locator('[data-loading-skeleton]')).toHaveCount(0, {
      timeout: 15_000
    })
    await page.evaluate(async () => {
      const images = Array.from(document.images)
      await Promise.all(
        images.map(async image => {
          image.loading = 'eager'
          await image.decode()
        })
      )
    })
    await expectNoOverflow(page)
    const distorted = await page.evaluate(() =>
      Array.from(document.images)
        .filter(image => {
          const { width: renderedWidth, height: renderedHeight } =
            image.getBoundingClientRect()
          if (!renderedWidth || !renderedHeight) return false
          const fit = getComputedStyle(image).objectFit
          if (fit === 'cover' || fit === 'contain') return false
          const naturalRatio = image.naturalWidth / image.naturalHeight
          return (
            Math.abs(renderedWidth / renderedHeight / naturalRatio - 1) > 0.025
          )
        })
        .map(image => image.alt || image.src)
    )
    expect(
      distorted,
      'visible images must retain their natural ratio or use explicit cropping'
    ).toEqual([])
    expect(errors).toEqual([])
    await page.screenshot({
      path: testInfo.outputPath(`public-${width}.png`),
      fullPage: true
    })
  })
}

test('typography uses only the self-hosted EB Garamond family', async ({
  page
}) => {
  const completedFontRequests: string[] = []
  const failedFontRequests: string[] = []
  page.on('requestfinished', request => {
    if (request.resourceType() === 'font') {
      completedFontRequests.push(request.url())
    }
  })
  page.on('requestfailed', request => {
    if (request.resourceType() === 'font') {
      failedFontRequests.push(request.url())
    }
  })

  await prepareHero(page, 1440, 900)
  await expect.poll(() => completedFontRequests.length).toBeGreaterThan(0)

  const fontFaces = await page.evaluate(() => ({
    available: document.fonts.check('400 1rem "EB Garamond"'),
    faces: Array.from(document.fonts).map(face => ({
      family: face.family.replace(/["']/g, ''),
      style: face.style,
      weight: face.weight
    }))
  }))
  expect(fontFaces.faces).toEqual([
    { family: 'EB Garamond', style: 'normal', weight: '400' }
  ])
  expect(fontFaces.available).toBe(true)

  await expectEbGaramond(page.locator('#home h1'), 'hero title')
  await expectEbGaramond(
    page.locator('header a[aria-label="VicentArt home"]'),
    'header brand'
  )
  await expectEbGaramond(page.locator('#process-heading'), 'process heading')
  await expectEbGaramond(
    page.locator('#process').getByRole('heading', { name: 'Share your idea' }),
    'process card title'
  )
  await expectEbGaramond(
    page.locator('#process li p').first(),
    'process body copy'
  )
  await expectEbGaramond(
    page.locator('#home a[href="#contact"]'),
    'hero contact action'
  )
  await expectEbGaramond(
    page.locator('#process li span').first(),
    'process step label'
  )
  await expectEbGaramond(
    page.locator('#booking').getByRole('button', {
      name: 'How does the deposit work?'
    }),
    'booking accordion trigger'
  )

  const fontPreloads = page.locator('link[rel="preload"][as="font"]')
  await expect(fontPreloads).toHaveCount(1)
  await expect(fontPreloads).toHaveAttribute(
    'href',
    /eb-garamond-latin-400\.woff2/
  )

  expect(
    completedFontRequests.filter(url => removedFontFamilies.test(url))
  ).toEqual([])
  expect(failedFontRequests).toEqual([])

  for (const width of typographyWidths) {
    await page.setViewportSize({ width, height: 900 })
    await expectNoOverflow(page)
  }
})

test('mobile menu sheet title uses EB Garamond', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Menu', exact: true })
  await expect(dialog).toBeVisible()
  await expectEbGaramond(
    dialog.getByRole('heading', { name: 'Menu', exact: true }),
    'mobile sheet title'
  )
})

test('mobile menu underlines extend beyond labels but skip the outlined action', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu', exact: true }).click()

  const dialog = page.getByRole('dialog', { name: 'Menu', exact: true })
  const work = dialog.getByRole('link', { name: 'Work', exact: true })
  const label = work.locator('span.animated-link-underline')
  const [targetWidth, navigationWidth] = await Promise.all([
    work.evaluate(element => element.getBoundingClientRect().width),
    dialog
      .getByRole('navigation', { name: 'Main navigation' })
      .evaluate(element => element.getBoundingClientRect().width)
  ])
  expect(targetWidth).toBeCloseTo(navigationWidth, 1)

  await work.hover()
  await expect
    .poll(() =>
      label.evaluate(element => {
        const underline = Number.parseFloat(
          getComputedStyle(element, '::after').width
        )
        return underline - element.getBoundingClientRect().width
      })
    )
    .toBeGreaterThan(0)
  await expect
    .poll(() =>
      label.evaluate(element => {
        const underline = Number.parseFloat(
          getComputedStyle(element, '::after').width
        )
        return underline - element.getBoundingClientRect().width
      })
    )
    .toBeLessThan(12)

  const contact = dialog.getByRole('link', {
    name: 'Contact the artist',
    exact: true
  })
  await expect(contact.locator('.animated-link-underline')).toHaveCount(0)
})

test('desktop navigation keeps a single animated underline per link', async ({
  page
}) => {
  await page.setViewportSize({ width: 1024, height: 800 })
  await page.goto('/')

  const navigation = page.getByRole('navigation', {
    name: 'Main navigation',
    exact: true
  })
  const work = navigation.getByRole('link', { name: 'Work', exact: true })

  await expect(navigation).toBeVisible()
  await expect(work).toHaveClass(/animated-link-underline/)
  await expect(work.locator('span.animated-link-underline')).toHaveCount(0)
  await work.hover()
  await expect
    .poll(() =>
      work.evaluate(element =>
        Number.parseFloat(getComputedStyle(element, '::after').width)
      )
    )
    .toBeGreaterThan(0)
})

test('process and footer links use full-width underlines without icons', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')

  const links = [
    page.locator('#contact').getByRole('link', {
      name: 'Review the full studio process',
      exact: true
    }),
    page
      .locator('footer')
      .getByRole('link', { name: 'Contact the artist', exact: true })
  ]

  for (const link of links) {
    const label = link.locator('.animated-link-underline-full')

    await expect(link.locator('svg')).toHaveCount(0)
    await expect(link).toHaveCSS('font-size', '16px')
    await link.hover()
    await expect
      .poll(() =>
        label.evaluate(
          element =>
            Number.parseFloat(getComputedStyle(element, '::after').width) /
            element.getBoundingClientRect().width
        )
      )
      .toBeGreaterThan(0.99)
    await expect
      .poll(() =>
        label.evaluate(
          element =>
            Number.parseFloat(getComputedStyle(element, '::after').width) /
            element.getBoundingClientRect().width
        )
      )
      .toBeLessThan(1.01)
  }
})

test('homepage mobile menu traps focus and returns it on Escape', async ({
  page
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: 'Menu', exact: true })
  await trigger.focus()
  await trigger.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Menu', exact: true })
  await expect(dialog).toBeVisible()
  await expectFocusTrap(page, dialog)
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(trigger).toBeFocused()
})

test('booking questions expand and collapse with the keyboard', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const question = page.getByRole('button', {
    name: 'How does the deposit work?'
  })
  await question.focus()
  await question.press('Enter')
  await expect(question).toHaveAttribute('aria-expanded', 'true')
  await expect(
    page.getByText(
      'A deposit is required to confirm your appointment and is applied to the total price of your tattoo.',
      { exact: true }
    )
  ).toBeVisible()
  await question.press('Enter')
  await expect(question).toHaveAttribute('aria-expanded', 'false')
})

test('the removed ink study route shows the noindex not-found page', async ({
  page
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page).toHaveTitle(/vicentart/i)
  await expect(
    page.locator('meta[name="robots"][content*="noindex"]')
  ).toHaveCount(0)
  await page.goto('/designs/ink-study/?ref=e2e#about')
  await expect(page).toHaveURL(
    'http://127.0.0.1:5174/designs/ink-study/?ref=e2e#about'
  )
  await expect(
    page.getByRole('heading', { name: 'Page not found' })
  ).toBeVisible()
  await expect(page).toHaveTitle('Page not found | VicentArt')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    'noindex, nofollow'
  )
})

for (const [path, hash] of [
  ['/designs', ''],
  ['/designs/a/', ''],
  ['/designs/c/contact/', '#contact']
]) {
  test(`public routes redirect ${path} with its query and section`, async ({
    page
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${path}?ref=e2e`)
    await expect(page).toHaveURL(`http://127.0.0.1:5174/?ref=e2e${hash}`)
    await expect(
      page.locator('meta[name="robots"][content*="noindex"]')
    ).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 375, height: 667 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 767, height: 900 }
]) {
  test(
    'centered hero preserves its content at ' +
      viewport.width +
      'x' +
      viewport.height,
    async ({ page }) => {
      await prepareHero(page, viewport.width, viewport.height)
      const contact = await expectOneHeroContact(page)
      const { portrait, explore } = await expectHeroContent(page)
      const geometry = await readHeroGeometry(page)

      expect(geometry.scrollY).toBe(0)
      expect(geometry.contact.height).toBeGreaterThanOrEqual(44)
      expect(geometry.contact.y).toBeGreaterThanOrEqual(
        geometry.banner.bottom - 1
      )
      expect(geometry.contact.bottom).toBeLessThanOrEqual(viewport.height)
      expect(geometry.contact.x).toBeGreaterThanOrEqual(0)
      expect(geometry.contact.right).toBeLessThanOrEqual(viewport.width)
      expect(geometry.image.y).toBeGreaterThanOrEqual(
        geometry.banner.bottom - 1
      )
      expect(geometry.image.y).toBeLessThan(viewport.height)
      expect(
        Math.abs(
          geometry.logo.x +
            geometry.logo.width / 2 -
            geometry.viewport.width / 2
        )
      ).toBeLessThanOrEqual(2)
      expect(
        Math.abs(
          geometry.title.x +
            geometry.title.width / 2 -
            geometry.viewport.width / 2
        )
      ).toBeLessThanOrEqual(2)
      expect(geometry.image.bottom).toBeGreaterThan(geometry.logo.y)
      expect(geometry.logo.bottom).toBeLessThanOrEqual(geometry.title.y)
      await expect(portrait).toHaveAttribute('fetchpriority', 'high')
      await expect(explore).toHaveAttribute('href', '#portfolio')
      await expectNoOverflow(page)

      if (viewport.width === 390) {
        await contact.focus()
        await page.keyboard.press('Enter')
        await expect(page).toHaveURL(/#contact$/)
        await expect(page.locator('#contact')).toBeInViewport()
      }
    }
  )
}

test('hero contact stays singular and centered across tablet widths', async ({
  page
}) => {
  await prepareHero(page, 699, 900)

  for (const width of [699, 700, 701]) {
    await page.setViewportSize({ width, height: 900 })
    await expectOneHeroContact(page)
    const geometry = await readHeroGeometry(page)
    await expectNoOverflow(page)

    expect(
      Math.abs(
        geometry.logo.x + geometry.logo.width / 2 - geometry.viewport.width / 2
      )
    ).toBeLessThanOrEqual(2)
    expect(
      Math.abs(
        geometry.title.x +
          geometry.title.width / 2 -
          geometry.viewport.width / 2
      )
    ).toBeLessThanOrEqual(2)
    expect(geometry.image.bottom).toBeGreaterThan(geometry.logo.y)
    expect(geometry.logo.bottom).toBeLessThanOrEqual(geometry.title.y)
    expect(geometry.image.y).toBeGreaterThanOrEqual(geometry.banner.bottom - 1)
  }
})

for (const viewport of [
  { width: 768, height: 900 },
  { width: 844, height: 390 },
  { width: 1024, height: 768 },
  { width: 1024, height: 600 },
  { width: 1280, height: 720 },
  { width: 1440, height: 900 }
]) {
  test(`two-column hero centers its identity beside the photograph at ${viewport.width}x${viewport.height}`, async ({
    page
  }) => {
    await prepareHero(page, viewport.width, viewport.height)
    const contact = await expectOneHeroContact(page)
    const { portrait, explore } = await expectHeroContent(page)
    const geometry = await readHeroGeometry(page)

    expect(geometry.scrollY).toBe(0)
    expect(centerX(geometry.image)).toBeLessThan(geometry.viewport.width / 2)
    expect(centerX(geometry.logo)).toBeGreaterThan(geometry.viewport.width / 2)
    expect(geometry.image.y).toBeGreaterThanOrEqual(geometry.banner.bottom - 1)
    expect(geometry.logo.y).toBeGreaterThanOrEqual(geometry.banner.bottom - 1)
    const identityAndActions = [
      geometry.logo,
      geometry.title,
      ...geometry.copy,
      geometry.contact,
      geometry.explore
    ]
    for (const box of identityAndActions) {
      expect(geometry.image.right).toBeLessThanOrEqual(box.x + 1)
      expect(
        Math.abs(centerX(box) - centerX(geometry.logo))
      ).toBeLessThanOrEqual(2)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(viewport.width)
    }
    expect(geometry.copy).toHaveLength(2)
    expect(geometry.logo.bottom).toBeLessThanOrEqual(geometry.title.y)
    expect(geometry.title.bottom).toBeLessThanOrEqual(geometry.copy[0].y)
    expect(geometry.copy[0].bottom).toBeLessThanOrEqual(geometry.copy[1].y)
    expect(geometry.copy[1].bottom).toBeLessThanOrEqual(geometry.contact.y)
    expect(geometry.contact.bottom).toBeLessThanOrEqual(geometry.explore.y)
    expect(geometry.contact.height).toBeGreaterThanOrEqual(44)
    expect(geometry.image.bottom).toBeGreaterThan(geometry.logo.y)
    expect(geometry.image.y).toBeLessThan(geometry.explore.bottom)
    expect(geometry.image.x).toBeGreaterThanOrEqual(0)
    expect(await portrait.getAttribute('alt')).toBe(artistPortraitName)
    expect(
      await page
        .locator('#home img[alt=""]')
        .evaluate(image => (image as HTMLImageElement).naturalWidth)
    ).toBeGreaterThan(0)
    expect(geometry.contact.bottom).toBeLessThanOrEqual(viewport.height)
    await expect(explore).toHaveAttribute('href', '#portfolio')
    await expect(contact).toBeVisible()
    await expectNoOverflow(page)
    await explore.scrollIntoViewIfNeeded()
    await expect(explore).toBeInViewport()
    await expectNoOverflow(page)
  })
}

test('short landscape hero preserves its reading order, vertical scrolling and width', async ({
  page
}) => {
  await prepareHero(page, 568, 320)
  const contact = await expectOneHeroContact(page)
  await expectHeroContent(page)
  const geometry = await readHeroGeometry(page)

  expect(geometry.image.y).toBeGreaterThanOrEqual(geometry.banner.bottom - 1)
  expect(geometry.logo.y).toBeLessThan(geometry.title.y)
  await expectNoOverflow(page)
  await contact.scrollIntoViewIfNeeded()
  await expect(contact).toBeInViewport()
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0)
  await expectNoOverflow(page)
  await expect(contact).toHaveAttribute('href', '#contact')
})

for (const viewport of [
  { width: 390, height: 844 },
  { width: 768, height: 900 },
  { width: 1440, height: 900 }
]) {
  test(`hero keeps its brand centered and contact actions usable when the portrait fails at ${viewport.width}px`, async ({
    page
  }) => {
    let portraitRequestFailed = false
    await page.route('**/*hero-artist*', async route => {
      if (route.request().resourceType() !== 'image') {
        await route.continue()
        return
      }
      portraitRequestFailed = true
      await route.abort()
    })
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const portraitFailure = page.waitForEvent(
      'requestfailed',
      request =>
        request.resourceType() === 'image' &&
        request.url().includes('hero-artist')
    )
    await page.goto('/')
    await portraitFailure

    await expect.poll(() => portraitRequestFailed).toBe(true)
    await expect(
      page.locator('#home img[alt*="Vicent working" i]')
    ).toHaveCount(0)
    const logo = page.locator('#home img[alt=""]')
    await expect(logo).toBeVisible()
    await logo.evaluate(async image => {
      await document.fonts.ready
      await (image as HTMLImageElement).decode()
    })
    const [logoBox, headerBox] = await Promise.all([
      logo.boundingBox(),
      page.getByRole('banner').boundingBox()
    ])
    if (!logoBox || !headerBox)
      throw new Error('Hero fallback layout is missing')
    expect(logoBox.y).toBeGreaterThan(headerBox.y + headerBox.height)
    expect(
      await logo.evaluate(image => (image as HTMLImageElement).naturalWidth)
    ).toBeGreaterThan(0)
    await expect(page.locator('#home h1')).toHaveText('VicentArt')
    const contact = await expectOneHeroContact(page)
    await expect(
      page.locator('#home').getByRole('link', {
        name: 'Explore the portfolio',
        exact: true
      })
    ).toBeVisible()
    const centered = await page.locator('#home').evaluate(hero => ({
      viewportWidth: document.documentElement.clientWidth,
      boxes: Array.from(hero.querySelectorAll('img, h1, p, a'), element => {
        const { x, width } = element.getBoundingClientRect()
        return { x, width }
      })
    }))
    for (const box of centered.boxes) {
      expect(
        Math.abs(centerX(box) - centered.viewportWidth / 2)
      ).toBeLessThanOrEqual(2)
    }
    await expectNoOverflow(page)
    await contact.click()
    await expect(page).toHaveURL(/#contact$/)
  })
}
