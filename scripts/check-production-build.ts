/// <reference types="node" />

import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const assets = resolve('dist/assets')
const assetNames = readdirSync(assets)
const files = assetNames.filter(name => name.endsWith('.js'))
assert.ok(files.length, 'Production JavaScript is missing')
const source = files
  .map(name => readFileSync(resolve(assets, name), 'utf8'))
  .join('\n')
for (const marker of [
  'data-ui-catalog',
  'Shared components',
  'View artist profile & philosophy',
  'Play slideshow'
]) {
  assert.ok(
    !source.includes(marker),
    `${marker} must stay out of production JavaScript`
  )
}

const fontAssets = assetNames.filter(name => name.endsWith('.woff2'))
assert.equal(
  fontAssets.length,
  1,
  'Production must emit exactly one WOFF2 font'
)
const [fontAsset] = fontAssets
assert.ok(
  fontAsset.toLowerCase().includes('eb-garamond'),
  `${fontAsset} must be the EB Garamond font`
)
for (const name of assetNames) {
  assert.ok(!/saira|jetbrains/i.test(name), `${name} is a retired font asset`)
}

const html = readFileSync(resolve('dist/index.html'), 'utf8')
const fontPreloads = [...html.matchAll(/<link\b[^>]*>/gi)]
  .map(match => match[0])
  .filter(tag => /\brel\s*=\s*["']?preload\b/i.test(tag))
  .filter(tag => /\bas\s*=\s*["']?font\b/i.test(tag))
assert.equal(fontPreloads.length, 1, 'Production must preload exactly one font')
const href = fontPreloads[0].match(/\bhref\s*=\s*["']?([^"'\s>]+)["']?/i)?.[1]
assert.ok(href, 'The font preload must have an href')
const preloadTarget = resolve('dist', href.replace(/^\/+/, ''))
assert.ok(
  existsSync(preloadTarget),
  `${href} must exist in the production build`
)
assert.equal(
  preloadTarget,
  resolve(assets, fontAsset),
  'The font preload must target the emitted EB Garamond WOFF2'
)

const css = assetNames
  .filter(name => name.endsWith('.css'))
  .map(name => readFileSync(resolve(assets, name), 'utf8'))
  .join('\n')
assert.ok(css.length, 'Production CSS is missing')
const fontFaces = [...css.matchAll(/@font-face\s*\{[^}]*\}/gi)].map(
  match => match[0]
)
assert.ok(
  fontFaces.some(face => /eb garamond/i.test(face) && face.includes(fontAsset)),
  'Production CSS must load the EB Garamond WOFF2'
)
assert.ok(
  !/saira|jetbrains|arial narrow/i.test(css),
  'Production CSS must not reference retired font families'
)
