# Stitch cloud snapshot — 2026-12-25

Read-only snapshot of the currently visible designs in [Stitch project `14587093072929101256`](https://stitch.withgoogle.com/projects/14587093072929101256).
The private project was captured on 2026-12-25 with `get_project`, `list_screens`,
`get_screen`, `list_design_systems`, and `download_file`; the Stitch cloud project
was not modified.

The project metadata was last updated on 2026-12-20. Its title is preserved
verbatim as the old prompt-like string `I want to create a Web for a Tatto Store like the image provided.`.

## Inventory

- **62 project instances:** 27 visible screens, 2 visible design-system instances,
  and 33 hidden screen instances that are intentionally excluded.
- **27 visible screens:** 25 `DESIGN` screens and 2 `DOCUMENT` screens.
- **25 DESIGN exports:** each has an HTML file and a PNG screenshot received from
  Stitch. Twelve legacy screen IDs keep their existing slugs; thirteen newer
  visible screens use the descriptive slugs listed below.
- **2 design systems:** both cloud design-system assets are captured as exact raw
  JSON reads.
- **Overall integration records:** [`../../metadata.json`](../../metadata.json)
  and [`../../integration-manifest.json`](../../integration-manifest.json) use
  schema version 2. This README is a human-readable overview.

## Local files and ignored artifacts

- `documents/vicentart-mobile-home.md` — cloud `DOCUMENT` screen `VicentArt Mobile Home`.
- `design-systems/vicentart-mobile-home.json` and
  `design-systems/vicentart-tattoo-artist.json` — the two cloud design-system
  assets, stored as the raw `{ name, version, designSystem }` entries returned by
  `list_design_systems`.
- `exports/` — local, Git-ignored HTML and PNG downloads named `{slug}.html` and
  `{slug}.png` (`.stitch/designs/stitch-cloud-2026-12-25/exports/`).
- `review/` — local, Git-ignored review workspace
  (`.stitch/designs/stitch-cloud-2026-12-25/review/`).
- `.gitignore` ignores `/exports/` and `/review/`; only the snapshot README,
  cloud document, design-system JSON files, and `.gitignore` are tracked.

The exact cloud resource names, byte counts, and SHA-256 hashes for every exported
HTML/PNG pair are recorded in [`../../integration-manifest.json`](../../integration-manifest.json).

## Cloud design documents

| Document | Stitch screen | Cloud resource | Local path | Bytes | Status |
| --- | --- | --- | --- | --- | --- |
| `DESIGN.md` | `2180304302419543128` | `projects/14587093072929101256/files/2180304302419544965` | `.stitch/DESIGN.md` | 14770 | Unchanged; cloud bytes match the existing baseline file |
| `VicentArt Mobile Home` | `10736539552074100813` | `projects/14587093072929101256/files/10736539552074103056` | `documents/vicentart-mobile-home.md` | 1889 | Written from the cloud document |

`.stitch/DESIGN.md` was not rewritten because the downloaded cloud bytes match
the existing file exactly. The manifest records the hashes of the bytes on disk.

## Cloud design systems

Both JSON files preserve the returned `manifestJson`, `styleGuidelines`, and
`theme` values verbatim, including their cloud inconsistencies.

| Asset | Display name | Version | Theme fonts | Notes |
| --- | --- | --- | --- | --- |
| `assets/07557a4e4eee4a659edbe53cd5f5c146` | VicentArt Mobile Home | 1 | Anton headings; EB Garamond body and labels | Theme and `manifestJson` use **Anton**, while `theme.designMd` prose and `documents/vicentart-mobile-home.md` call for **Saira Condensed** regular 400. The theme background is `#141313`; the document describes `#000000` ink black. Both values are preserved as captured. |
| `assets/f4d12f1305024789a7246059272b3877` | Vicentart Tattoo Artist | 1 | Cinzel headings; Roboto body and labels | Stitch's native extraction (Cinzel/Roboto, `#131313` background, `ROUND_EIGHT`) differs from the unchanged baseline `.stitch/DESIGN.md`; these cloud values are preserved verbatim. |

## Visible screens

Dimensions in the **Stitch size** column come from `list_screens`/`get_screen`.
`PNG pixels` records the actual decoded PNG dimensions; it differs from the
Stitch metadata for five screens.

| Slug | Origin | Stitch screen title | Screen ID | Stitch size | PNG pixels | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `a-home-mobile` | legacy | A · Galería de obra · Mobile · Original assets | `11652374572401789034` | 390×8880 | 390×8880 | |
| `a-home-desktop` | legacy | A · Galería de obra · Desktop · Original assets | `16992451358060678693` | 1440×6215 | 1440×6215 | |
| `b-home-mobile` | legacy | B · El artista y su trabajo · Mobile · Original assets | `3456769378707669241` | 390×6129 | 390×6129 | |
| `c-portfolio-mobile` | legacy | C · Explorar y consultar · Portfolio · Mobile · Original assets | `6028925605545297506` | 390×5364 | 390×5364 | |
| `c-home-desktop` | legacy | C · Explorar y consultar · Home · Desktop · Original assets | `9684331225790825676` | 1440×3920 | 1440×3920 | |
| `c-about-desktop` | legacy | C · Explorar y consultar · About · Desktop · Original assets | `11559291833931608345` | 1440×4438 | 1440×4438 | |
| `c-home-mobile` | legacy | C · Explorar y consultar · Home · Mobile · Original assets | `8913682602357850420` | 390×3771 | 390×3771 | |
| `c-about-mobile` | legacy | C · Explorar y consultar · About · Mobile · Original assets | `16235453574135222053` | 390×4720 | 390×4720 | |
| `b-home-desktop` | legacy | B · El artista y su trabajo · Desktop · Original assets | `17213536861456421420` | 1440×8385 | 1440×8385 | |
| `c-contact-desktop` | legacy | C · Explorar y consultar · Contact · Desktop · Original assets | `17137940145884781717` | 1440×2330 | 1440×2330 | |
| `c-portfolio-desktop` | legacy | C · Explorar y consultar · Portfolio · Desktop · Original assets | `15866896281994293542` | 1440×2184 | 1440×2184 | |
| `c-contact-mobile` | legacy | C · Explorar y consultar · Contact · Mobile · Original assets | `2694064510612480498` | 390×3752 | 390×3752 | |
| `the-folio` | assigned | VicentArt — The Folio | `0fb5f8f7091f4bb0bcda18950d4d9247` | 2560×2048 | 1280×1024 | PNG pixel size differs from Stitch metadata |
| `in-the-studio` | assigned | VicentArt — In the Studio | `41bd2d71bac740d9b2726b80d79f211d` | 2560×2048 | 1280×1024 | PNG pixel size differs from Stitch metadata |
| `the-cover` | assigned | VicentArt — The Cover | `c7fe490af84546849f86a4c57fb66c15` | 2560×2048 | 1280×1024 | PNG pixel size differs from Stitch metadata |
| `mobile-cover-editorial-collage` | assigned | VicentArt — Mobile Cover (Editorial Collage) | `924e8098c52c463d9e039cb3ad8d881b` | 780×1768 | 780×1768 | Instance label and HTML `<title>` read `VicentArt — The Cover` |
| `mobile-cover-filmstrip` | assigned | VicentArt — Mobile Cover (Filmstrip) | `476d08950a024ee7a9d99f54ce31d00e` | 780×2040 | 780×2312 | PNG pixel size differs from Stitch metadata |
| `mobile-gallery-frame` | assigned | VicentArt — Mobile Gallery Frame | `1cd9b3f59d744db1ab08a10f5aed2860` | 780×1768 | 780×1768 | |
| `mobile-studio-monolith` | assigned | VicentArt — Mobile Studio Monolith | `e11b81ae4d2b4c178780215b0963ca62` | 780×2126 | 780×2398 | PNG pixel size differs from Stitch metadata |
| `desktop-home-by-appointment` | assigned | `/` | `15577708642330069045` | 2560×2074 | 2560×2074 | Stitch title is `/`; captures the desktop home page by appointment |
| `mobile-hero-a-exhibition-poster` | assigned | VicentArt — Mobile Hero A (Exhibition Poster) | `6d87a8660d7d41c5a4ddfbca6f9a0b64` | 780×1768 | 780×1768 | |
| `mobile-hero-c-artists-invitation` | assigned | VicentArt — Mobile Hero C (Artist's Invitation) | `81e0ad0c59e04f919eb48469edc5b6d1` | 780×1768 | 780×1768 | |
| `mobile-hero-b-spine` | assigned | VicentArt — Mobile Hero B (Spine) | `b39d57e7f7e54ec38dca5c4f5078c48f` | 780×1768 | 780×1768 | |
| `desktop-hero-b-spine` | assigned | VicentArt — Desktop Hero B (Spine) | `1ea583d3682c4af3815865800ca486aa` | 2560×2048 | 2560×2048 | |
| `desktop-hero-c-artists-invitation` | assigned | VicentArt — Desktop Hero C (Artist's Invitation) | `4a6dc87cd59e436f8e2984da5a6fbd41` | 2560×2048 | 2560×2048 | |

## Inconsistencies and limitations

- The project title is preserved verbatim as the old prompt-like string
  `I want to create a Web for a Tatto Store like the image provided.`.
- Screen `924e8098c52c463d9e039cb3ad8d881b` has Stitch title
  `VicentArt — Mobile Cover (Editorial Collage)`, while its project instance label
  and exported HTML `<title>` read `VicentArt — The Cover`.
- Screen `15577708642330069045` has Stitch title `/`; it captures the desktop home
  page by appointment and was assigned the slug `desktop-home-by-appointment`.
- Five screenshots have PNG pixel dimensions different from the `list_screens`/
  `get_screen` screen metadata: `the-folio`, `in-the-studio`, `the-cover`,
  `mobile-cover-filmstrip`, and `mobile-studio-monolith`. The manifest stores the
  Stitch metadata dimensions at screen level and the actual PNG dimensions in each
  screenshot entry.
- Legacy screen titles are currently in Spanish while their original IDs are
  preserved; the legacy slugs continue to map to those IDs.
- HTML `<title>` values are preserved verbatim and can differ from Stitch screen
  titles (for example, `mobile-cover-editorial-collage` and legacy desktop exports).
- Hidden screens were not fetched or included, and design-system instances are
  assets rather than screens.
- `DESIGN_V2` cloud resources use their exact `fileEntries/html` and
  `fileEntries/screenshot` names; resource names were never constructed locally.
- The snapshot is a point-in-time reference, not an automatic synchronization
  service. Re-capture from the cloud when the project changes.

## Verification

- Every exported byte count and SHA-256 in the manifest was recomputed from the
  written files, and every PNG signature and IHDR dimension matches the recorded
  pixel dimensions.
- `list_screens` and `get_screen` returned matching metadata for all 27 visible
  screens (25 `DESIGN` + 2 `DOCUMENT`), and project instance counts confirm 33
  hidden instances were excluded.
- `list_design_systems` returned both cloud design-system assets; their JSON files
  are exact serialized copies of the returned entries.
- The approved manifest SHA-256 in `.stitch/metadata.json` matches the finalized
  `.stitch/integration-manifest.json` bytes.
