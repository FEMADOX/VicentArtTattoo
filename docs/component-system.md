# Shared component system

The shared CSS source is src/global.css; components.json points shadcn there. Components live in src/components/ui/, use Radix behavior, and import cn from @/lib/utils. Call sites use variants for appearance and className for layout. DaisyUI and react-icons were removed; lucide-react supplies the consistent icon set. The shadcn CLI is a development dependency.

## Foundations

background, foreground, body, surface, card, popover, muted-foreground, border, input, ring, and link are semantic color utilities. border is decorative; input is the stronger interactive boundary. The dark palette is on :root, and html.dark plus color-scheme: dark keep browser controls and portals coherent.

Use font-display for headings, font-body for copy, and font-label for controls and captions; all three resolve to EB Garamond. The label role differentiates through size, case, and tracking. Local WOFF2 files include their OFL licenses and SHA-256 provenance in src/assets/fonts/README.md. Only regular normal Latin EB Garamond 400 ships. Saira Condensed and JetBrains Mono were removed in the December 2026 single-family consolidation. The fixed type ramp is 12, 14, 16, 18, 20, 24 and 30px; display headings can use the documented fluid scale.

--design-bg, --design-surface, --design-border, --design-muted, and --design-header-height preserve the design-version interface. Durations are --duration-fast (150ms), --duration-overlay (240ms), and --duration-image (500ms), with --ease-out. The entire corner scale is zero; use rounded-full explicitly for controls.

## Components and composition

- Button: existing variants and sizes, asChild, native button props/ref. data-preview-state can pin a visual state without overriding real interaction. Disabled uses native disabled.
- Dialog: standard Trigger, Close, Content, Header, Footer, Title, Description, Portal and Overlay exports. Content supports showCloseButton; provide an accessible close action when false. Every dialog needs a Title and a Description, visibly or with sr-only.
- Sheet: standard Root, Trigger, Close, Content, Header, Footer, Title and Description exports. Content supports side and showCloseButton. Use for mobile navigation, with a Title and Description.
- Accordion: Root, Item, Trigger and Content. Pass a unique value per Item; preserve the Root single or multiple type contract.
- Slider: controlled value/onValueChange arrays or defaultValue; aria-label, aria-labelledby, aria-describedby, and aria-valuetext reach the actual thumb. Supply a meaningful label and value text for opacity.
- Carousel: existing Embla API, orientation, plugins and exports. Arrow controls are 44px. The calling section owns autoplay decisions.

Portal overlays use layers 80/81, above page navigation. Both entering and exiting animations last 240ms; global reduced-motion rules suppress nonessential movement. Dialog content scrolls within a mobile dynamic viewport. These are shared component responsibilities, not caller-specific patches.

### Home hero

The home hero keeps its centered photograph-to-identity stack below 768px, including the compact short-phone treatment. From 768px, a vertically centered 53% photograph / 47% identity grid spans at most 90rem. The right column holds the original studio logo without negative overlap, the fluid VICENTART wordmark, location, concise introduction, and two stacked existing in-page actions. Preserve the photo's natural proportions and visible lamp, face, tattoo machine, and hands; constrain its size by available viewport height and blend it into the black canvas with bottom and side fades, broadening the fade toward the identity. If the photo fails, the identity spans and centers across the grid. This image fade is the only gradient exception; gradients do not extend to controls, cards, or other sections.

Use EB Garamond regular for the hero wordmark and every heading; the hero keeps its fluid display scale. The contact action remains an outlined pill linking to `#contact`; portfolio exploration remains a text link to `#portfolio` with the shared animated underline. Inline links and link-variant navigation controls use the same centered underline on hover and keyboard focus, with a near-instant transition for reduced motion. In the mobile menu, text-link underlines extend slightly beyond their labels while preserving full-width touch targets; the outlined contact action stays unadorned. Provide descriptive alternative text for the informative portrait and empty alternative text for the adjacent decorative logo. Scale imagery and spacing on narrow and short viewports without clipping the copy or actions. Entrance motion is restrained and reduced motion renders the complete hero without animation. Keep navigation branding, the About portrait, and portfolio assets unchanged.

## Portfolio selection

The public portfolio separates four recorded-view works in Life movement from
eight photographs in Still tattoos. Desktop uses two and three columns
respectively; both sections stack on mobile. Cards show finished tattoos by
default. **Play drawing** below each card loads and starts that work's drawing;
loading failures leave the photograph and a **Retry drawing** action. Reduced
motion preserves the finished photograph. Recorded views retain deliberate drag
and keyboard angle controls.

Each work has a View original button. The shared Dialog browses all twelve
works and returns focus to the button that opened it. Photographs preserve
their intrinsic dimensions and use object-contain. The enlarged viewer retains
its viewport-based containment.

## Image viewer

ArtworkDialog owns the image frame, caption, header and action area for the
public portfolio's artwork viewer. Its panel has a viewport-based height capped at 960px
and a maximum width of 896px. A flexible image area contains each complete
photograph, retaining its source dimensions. Captions reserve 64px and controls
reserve at least 44px, keeping the layout stable while navigating the collection.
Longer text can grow rather than being truncated. At narrow widths, Previous
and Next retain their accessible names while their visual labels collapse to
icons. Short landscape viewports place the photo beside the caption and controls
to preserve viewing space.

## Public component use

The public site at `/` is the only live composition. Its navigation, artwork viewer,
gallery and recorded-view controls exercise the shared Button, Sheet, Dialog,
Carousel and Slider primitives in their actual user flows.

## Historical verification record — 2026-11-02

The checks below describe the earlier component-system migration, before the
development catalog and comparison views were removed. Counts describe separate
runs and must not be added together as unique cases.

| Check                                   | Result and scope                                                                                                                                    |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit suite                              | 40 tests passed.                                                                                                                                    |
| Full end-to-end suite                   | 42 tests passed in the earlier integrated build/browser run.                                                                                        |
| Subsequent catalog/state regression run | 34 tests passed.                                                                                                                                    |
| Subsequent C / About regression run     | 5 tests passed.                                                                                                                                     |
| Final check-all                         | Passed: formatting checked 22 files, quality checked 54 files, TypeScript passed, and Tailwind scanned all 49 source TS/TSX files with zero issues. |
| Final production build                  | Passed both build steps; emitted CSS was 69.26KB and the local EB Garamond WOFF2 file was present.                                                  |
| Independent visual finish review        | Ship, with no findings in the eight required desktop/mobile captures.                                                                               |

The visual review was scoped to the supplied captures in .impeccable/review/final; the retained-view captures were in .impeccable/review/catalog. This is not a claim of exhaustive browser, device, or WCAG certification. A separate actual-Chrome production-route smoke check was tracked by that task.

The design detector ran once. Its font advisories were addressed through the shared fixed type ramp, but it was not rescanned; no zero-advisory detector result is claimed. The user-pinned direction and code-led compositions were preserved. No new raster assets were generated, and the existing artwork is unchanged.

The implementation adds no backend or new user claims. Local fonts cover normal Latin weight 400; add an explicitly licensed subset or weight only if future content requires it.

### Historical production smoke before the public portfolio integration

The November 6 Chrome check covered the production build before the ink projects joined the public portfolio. At that revision, `/__ui` and `/__ui/` rendered the noindex not-found page and the ink study was a separate noindex route. The public homepage rendered Design A and loaded all three local fonts without failed resources. No browser errors occurred. Evidence is local at `.impeccable/review/production-smoke.json`; QA servers were stopped without touching the user's development server. Firefox and WebKit were not tested.
