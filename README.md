# VicentArt Tattoo

A single-page portfolio website presenting VicentArt's work and contact information. The site's interface and public-facing copy are in English.

## Technology

- React 19 and TypeScript
- Vite+ as the development and build toolchain
- Tailwind CSS v4 with shared shadcn/Radix UI components
- Embla Carousel for the gallery
- Motion for section transitions, drawing playback and recorded-view interactions

This is a static frontend application. It has no backend and requires no environment variables to run.

## Development

The project pins Node.js `26.13.0` in `.node-version` and pnpm `12.16.1` in `packageManager`.

The commands below require the [Vite+ CLI](https://viteplus.dev/guide/) and RTK on `PATH`. VS Code extension recommendations and quality/build tasks are in `.vscode/`.

```powershell
rtk vp install
rtk vp dev
```

Vite prints the local address in the terminal when the server starts.

## Commands

```powershell
rtk vpr check
rtk vpr tsc
rtk vpr check-all
rtk vpr format
rtk vpr format:check
rtk vpr lint:fix
rtk vpr lint:tailwind
rtk vpr lint:tailwind:fix
rtk vpr test
rtk vpr test:watch
rtk vpr test:e2e
rtk vpr build
rtk vp preview
```

Prefix shell commands with `rtk`. Use `rtk vpr <name>` to run scripts from `package.json` or tasks from `vite.config.ts`; `rtk vp <name>` invokes a Vite+ built-in. The `build` task runs the TypeScript build, Vite build and production-output checks; `rtk vp build` alone skips the other steps. `check-all` runs formatting, lint, type checks and `tailwind-lint`.

Vitest discovers `*.test.ts`, `*.test.tsx`, `*.spec.ts` and `*.spec.tsx` files under `tests/unit/` and `tests/integration/`. Playwright recursively discovers browser tests under `tests/e2e/`, and its task builds the app first. TypeScript checks both `src/` and `tests/`.

Sections in `src/sections/` and the portfolio feature in `src/features/portfolio/` use Tailwind v4 utilities and reusable class constants, without dedicated stylesheets or CSS Modules except for the hero portrait motion stylesheet, `src/sections/ArtistMotion.module.css`. `src/global.css` contains the Tailwind entry point, local fonts and shared dark theme. `DESIGN.md` and [the component system](docs/component-system.md) document the shadcn/Radix standard; DaisyUI has been removed. `lint:tailwind:fix` canonicalizes utility classes; conflicts without an automatic fix are reviewed manually. Editor settings include the flat `styles`, `inlineArtworkStyles` and `siteStyles` constants in class extraction.

## Formatting

Biome is the project's linter and formatter; its configuration is in `biome.json`. Vite+ remains responsible for the dev server, builds, tests and task runner.

```powershell
rtk vpr format
rtk vpr format:check
```

Biome uses two spaces, single quotes in JavaScript and TypeScript, no semicolons, no trailing commas, double quotes in JSX, and an 80-column line width. TypeScript keeps its type annotations. Biome also organizes imports and checks the supported Markdown, CSS, JSON and YAML files selected by `biome.json`.

`format` runs `biome check --write`, applying formatting, safe lint fixes, and import organization. `format:check` runs `biome ci` without writing. Warning severities follow `biome.json`. VS Code uses the Biome extension for formatting and fix-on-save, and the pre-commit hook and CI use the same configuration.

`lint:fix` runs Biome's safe lint fixes without formatting. `vpr check-all` adds the TypeScript build check and Tailwind class lint; `vpr tsc` remains the full TypeScript type check because Biome does not replace it.

Biome's file scope and generated/tooling exclusions are defined in `biome.json`. HTML is excluded; generated files and project artifacts stay outside formatter and lint runs. `lineEnding: auto` selects native line endings, and CI configures Git checkout accordingly.

## CodeGraph

The project configures [CodeGraph](https://github.com/colbymchenry/codegraph) in `codegraph.json`. Its local SQLite index is stored in `.codegraph/`, which Git ignores. The global CLI and MCP are used without adding site dependencies.

To create the index in a fresh clone and query the code:

```powershell
rtk codegraph init
rtk codegraph status
rtk codegraph explore "SiteApp ArtworkGallery useTattooViews"
```

The active MCP updates the index when source code or exclusions change. You can also sync manually with `codegraph sync` and check pending changes with `codegraph status`. For MCP queries, pass the absolute project root as `projectPath` to `codegraph_explore`.

Before rebuilding with `codegraph index`, close the MCP client currently writing to the index. CodeGraph supports one writer; keep its lock while it is active.

Skills and tool artifacts are excluded. The app's UI components, utilities and image exports remain indexed; CodeGraph excludes dependencies and build outputs by default.

## Agent guides

AGENTS.md centralizes the working instructions, validation commands and CodeGraph workflow. The 12 shared skills are kept as read-only references in `.agents/skills/`, with their sources and hashes recorded in `skills-lock.json`.

Links in `.claude/skills/` point to the same references. GitHub Copilot and the JetBrains assistant use regular Markdown instruction files that refer to `AGENTS.md`, which also works in Windows clones without link support. New Windows clones need Git and system support to preserve symbolic links; the canonical references remain in `AGENTS.md` and `.agents/skills/`.

## Stitch designs

The [documented Stitch integration](.stitch/README.md) records the read-only cloud snapshot captured on 2026-12-25: 27 visible screens (25 design exports with HTML/PNG pairs and 2 design documents), while 33 hidden screen instances are excluded. The schema version 2 manifest records exact cloud resource names, hashes and limitations, and metadata lists both cloud design systems and the approved manifest hash. The baseline [Stitch design document](.stitch/DESIGN.md) remains unchanged because the cloud document bytes match it; see the [snapshot inventory](.stitch/designs/stitch-cloud-2026-12-25/README.md) for the full screen list and preserved cloud inconsistencies.

The local HTML, PNG, review and temporary files stay in `.stitch/designs/stitch-cloud-2026-12-25/exports/` and `.stitch/designs/stitch-cloud-2026-12-25/review/`, outside Git; no separate cache is retained. The tracked integration records use LF to preserve their hashes. Treat the cloud snapshot as a point-in-time reference and review its documented inconsistencies before using a native export as a redesign baseline.

## Selected design

The public site at `/` has a responsive gallery, booking process, contact options and Motion animations. Its portfolio contains the eight existing photographs and four recorded-view projects, with optional drawing animation integrated into the artwork viewer. The removed `/designs/ink-study` URL renders the noindex not-found page.

See [routes, interactions and validation](docs/design-previews.md). Run `rtk vp dev` to view the site locally.

## Project map

```text
index.html                 Page metadata and HTML entry point
public/logo.svg            Logo
src/main.tsx               React mount
src/App.tsx                Public entry point and route compatibility
src/app/                   Site composition, layout and route handling
src/sections/              Public page sections
src/features/portfolio/    Gallery, artwork viewer, data and interaction state
  data/                    Artwork collection, drawing data and video studies
  viewer/                  Drawing animation and recorded-view components
    hooks/                 Drawing controller, playback, drag and image/video state
  types.ts                 Shared tattoo image contract
  utils/                   Drawing, timeline and recorded-view calculations
  styles.ts                Flat inlineArtworkStyles class map for gallery and drawing controls
src/components/ui/         Shared shadcn/Radix primitives and carousel
src/content/site.ts        Shared artist and contact content
src/contexts/              Shared motion context and consumer hook
src/motion/                Shared motion behavior and feature loading
src/styles/site.ts         Shared site class constants
src/assets/images/         WebP images and their exports
src/lib/                   CSS class utilities
src/global.css             Tailwind v4, local fonts and semantic tokens
tests/unit/app/             Route-resolution unit tests
tests/unit/portfolio/       Pure drawing, view and timeline tests
tests/integration/app/      Hosting route configuration checks
tests/integration/portfolio/ Portfolio collection and public media checks
tests/e2e/app/              Public site and navigation flows
tests/e2e/portfolio/        Gallery, viewer and media interactions
tests/fixtures/ink-views/   Vite-served viewer fixture and synthetic images
```

Shared artist and contact content lives in `src/content/site.ts`; portfolio data lives with its feature. Keep public copy in English unless a language change is explicitly requested.

`InkDrawing` composes the drawing controls, frame and surface. Its controller hook owns playback and viewer state, while `InkDrawingSvg` renders the animated SVG, masks and needle. `PreparedTattooDrawing` loads and validates drawing data and preserves the original photo and retry action when loading fails.

## Module exports

A source module with exactly one exported symbol uses `export default`; its consumers use a default import. Modules exposing multiple symbols keep named exports, including shared UI primitives and modules that expose both values and types. Import types with `import type` when they are only used for type checking.

For example, [portfolio styles](src/features/portfolio/styles.ts) exports one class map:

```typescript
const inlineArtworkStyles = {
  frame: 'relative aspect-3/4 w-full overflow-hidden border-y border-border',
  photo: 'absolute inset-0 size-full object-contain',
  // ... other flat class entries
}

export default inlineArtworkStyles
```

Its consumers import it directly:

```typescript
import inlineArtworkStyles from '@/features/portfolio/styles'
```

## Component system

Shared primitives power the public site's navigation, artwork viewer, gallery and booking/contact flows. The site has one public design; former comparison views and the development catalog are not part of the app.

`rtk vpr check-all` checks formatting, lint, types and Tailwind classes across TS/TSX files. `rtk vpr test:e2e` builds the app and runs Playwright; Windows uses installed Chrome, while Linux requires `rtk vpx playwright install --with-deps chromium`.
