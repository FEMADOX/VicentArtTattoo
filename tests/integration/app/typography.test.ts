import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import indexHtml from '../../../index.html?raw'

const ebGaramondStack = /^"EB Garamond",\s*Garamond,\s*Georgia,\s*serif$/
const removedFamilies = /saira|jetbrains|arial narrow/i

// Vitest stubs CSS modules, including their ?raw form, so read the source.
const globalCss = readFileSync(
  fileURLToPath(new URL('../../../src/global.css', import.meta.url)),
  'utf8'
)
const fontsDirectory = fileURLToPath(
  new URL('../../../src/assets/fonts/', import.meta.url)
)
const sourceDirectory = fileURLToPath(new URL('../../../src/', import.meta.url))

const uiSourceFiles = (directory: string) => {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.(?:css|ts|tsx)$/.test(entry.name))
    .map(entry => join(entry.parentPath, entry.name))
}

const fontFaceBlocks = (css: string) => {
  return [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map(match => match[1])
}

const linkTags = (html: string) => {
  return [...html.matchAll(/<link\b[^>]*>/gi)].map(match => match[0])
}

describe('site typography', () => {
  it('declares a single self-hosted EB Garamond 400 face', () => {
    const faces = fontFaceBlocks(globalCss)

    expect(faces).toHaveLength(1)
    const [face] = faces
    expect(face).toMatch(/font-family\s*:\s*["']?EB Garamond["']?\s*;/)
    expect(face).toMatch(/font-weight\s*:\s*400\s*;/)
    expect(face).toMatch(/font-style\s*:\s*normal\s*;/)
    expect(face).toMatch(/font-display\s*:\s*swap\s*;/)
    expect(face).toMatch(
      /src\s*:\s*url\([^)]*eb-garamond-latin-400\.woff2[^)]*\)\s*format\(["']woff2["']\)\s*;/
    )
  })

  it('points every font token at the EB Garamond stack', () => {
    const tokens = [
      ...globalCss.matchAll(/(--font-[\w-]+)\s*:\s*([^;]+);/g)
    ].map(([, name, value]) => ({ name, value: value.trim() }))

    expect(tokens.map(token => token.name).sort()).toEqual([
      '--font-body',
      '--font-display',
      '--font-label'
    ])
    for (const { name, value } of tokens) {
      expect(value, `${name} must use the EB Garamond stack`).toMatch(
        ebGaramondStack
      )
    }
  })

  it('keeps removed font families out of the stylesheet and document head', () => {
    expect(globalCss).not.toMatch(removedFamilies)
    expect(indexHtml).not.toMatch(/saira|jetbrains/i)
  })

  it('keeps the removed monospace utility out of UI source', () => {
    const offenders = uiSourceFiles(sourceDirectory).filter(file =>
      /\bfont-mono\b/.test(readFileSync(file, 'utf8'))
    )

    expect(offenders).toEqual([])
  })

  it('preloads the EB Garamond woff2 asset once', () => {
    const fontPreloads = linkTags(indexHtml).filter(
      tag =>
        /\brel\s*=\s*"preload"/i.test(tag) && /\bas\s*=\s*"font"/i.test(tag)
    )

    expect(fontPreloads).toHaveLength(1)
    const [preload] = fontPreloads
    expect(preload).toMatch(/\bhref\s*=\s*"[^"]*eb-garamond-latin-400\.woff2"/i)
    expect(preload).toMatch(/\btype\s*=\s*"font\/woff2"/i)
    expect(preload).toMatch(/\bcrossorigin(?=[\s/>])/i)
  })

  it('ships only the EB Garamond font files', () => {
    const files = readdirSync(fontsDirectory)

    expect(files.sort()).toEqual([
      'README.md',
      'eb-garamond-latin-400.woff2',
      'ebgaramond-OFL.txt'
    ])
    expect(files.filter(file => /saira|jetbrains/i.test(file))).toEqual([])
  })
})
