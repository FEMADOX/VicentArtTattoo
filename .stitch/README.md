# VicentArtTattoo in Stitch

This folder records the current read-only snapshot of the visible designs in
[the private Stitch project](https://stitch.withgoogle.com/projects/14587093072929101256).
The snapshot was captured on 2026-12-25 without modifying the cloud project.
The project title is preserved verbatim as the old prompt-like string
`I want to create a Web for a Tatto Store like the image provided.`.

## Snapshot records

- [`designs/stitch-cloud-2026-12-25/README.md`](designs/stitch-cloud-2026-12-25/README.md)
  is the snapshot overview and per-screen inventory.
- [`metadata.json`](metadata.json) records the project metadata, counts, design
  systems, design documents, verification status, and the approved manifest
  SHA-256. It uses schema version 2.
- [`integration-manifest.json`](integration-manifest.json) is the schema version 2
  file manifest with exact cloud resource names, byte counts, SHA-256 hashes, and
  limitations for the snapshot.
- [`DESIGN.md`](DESIGN.md) is the unchanged website design baseline. The cloud
  `DESIGN.md` document was downloaded and its bytes match this file exactly, so it
  was not rewritten.

The snapshot contains the 27 currently visible screens: 25 `DESIGN` screens
captured as HTML and PNG pairs, plus 2 `DOCUMENT` screens. The 33 hidden screen
instances in the project are excluded. Both cloud design-system assets are stored
as exact raw JSON reads in
[`designs/stitch-cloud-2026-12-25/design-systems/`](designs/stitch-cloud-2026-12-25/design-systems/):

- `assets/07557a4e4eee4a659edbe53cd5f5c146` — **VicentArt Mobile Home**
- `assets/f4d12f1305024789a7246059272b3877` — **Vicentart Tattoo Artist**

Twelve legacy screen IDs keep their existing slugs; the thirteen newer visible
screens use descriptive slugs recorded in the manifest. The second cloud document,
`VicentArt Mobile Home` (screen `10736539552074100813`), is saved at
`designs/stitch-cloud-2026-12-25/documents/vicentart-mobile-home.md`.

## Local artifacts and policy

The snapshot's downloaded HTML/PNG pairs live under the Git-ignored local path
`.stitch/designs/stitch-cloud-2026-12-25/exports/`; the local review workspace is
`.stitch/designs/stitch-cloud-2026-12-25/review/`. The snapshot `.gitignore`
ignores `/exports/` and `/review/`. No separate cache of raw API responses or
historical local captures is retained under `.stitch/`. Commit the tracked README,
document, design-system JSON files, and integration records; use the manifest to
verify local downloads rather than committing generated exports.

The Stitch project was read with `get_project`, `list_screens`, `get_screen`,
`list_design_systems`, and `download_file` only; no mutating Stitch calls were
made. Recorded cloud values are preserved verbatim, including these limitations:

- The project title remains the old prompt-like string shown above.
- Screen `924e8098c52c463d9e039cb3ad8d881b` is titled
  `VicentArt — Mobile Cover (Editorial Collage)` in Stitch metadata, while its
  instance label and HTML `<title>` read `VicentArt — The Cover`.
- Screen `15577708642330069045` is titled `/` and captures the desktop home page;
  it uses the assigned slug `desktop-home-by-appointment`.
- Five screenshot PNGs have pixel dimensions different from the
  `list_screens`/`get_screen` metadata; both sets of dimensions are recorded.
- The **VicentArt Mobile Home** design system theme and `manifestJson` reference
  Anton for headlines, while its `designMd` prose and the cloud
  `VicentArt Mobile Home` document specify Saira Condensed regular 400. The theme
  background `#141313` also differs from the document's `#000000` ink black.
- The **Vicentart Tattoo Artist** design system preserves Stitch's native
  extraction (Cinzel/Roboto, `#131313`, `ROUND_EIGHT`), which differs from the
  unchanged `.stitch/DESIGN.md` baseline.

Stitch is a point-in-time snapshot, not an automatic synchronization service. For
another capture, re-read the cloud project, keep hidden-screens handling explicit,
write new exports under the ignored path, and recompute all hashes and the
approved manifest SHA-256 from the bytes actually written.
