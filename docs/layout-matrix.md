# Layout Matrix

The harness defines 14 layout types (`scripts/lib/outline-schema.mjs`
`LAYOUT_TYPES`). Slidev themes are backends: the harness never hard-codes a
slide as raw HTML unless a type has no reasonable theme layout. Verified
against `slidev-theme-academic@2.1.0`, `slidev-theme-scholarly@1.3.3`, and
`@slidev/cli@52.16.0`'s bundled core-layouts reference (checked by
extracting the actual npm tarballs, not from memory).

## Default backend: `slidev-theme-academic`

Theme-provided layouts: `cover`, `intro`, `table-of-contents`, `figure`,
`figure-side`, `index`. Everything else falls back to Slidev core layouts.

| Harness layout   | Slidev layout            | Notes |
|------------------|---------------------------|-------|
| `cover`          | `cover` (theme)           | |
| `agenda`         | `table-of-contents` (theme) | |
| `section`        | `section` (core)          | theme has no dedicated divider |
| `claim`          | `statement` (core)        | one big sentence |
| `two-column`     | `two-cols` (core)         | |
| `figure`         | `figure` (theme)          | `figureUrl`, `figureCaption` props |
| `figure-side`    | `figure-side` (theme)     | `figureUrl`, `figureCaption`, `figureX` props |
| `comparison`     | `two-cols` (core) + table  | no dedicated layout; compose |
| `evidence-table` | `default` (core)          | plain layout, content is a markdown table |
| `quote`          | `quote` (core)            | |
| `takeaway`       | `statement` (core)        | same base as `claim`; differentiate with `class:` |
| `video`          | `full` (core)             | embed `<video>` manually; no dedicated layout |
| `references`     | `index` (theme)           | needs real `uri` per entry — omit real URLs you can't verify; use plain `default` bullets instead when there is nothing to link to |
| `backup`         | `section` (core) + `default` | `section` marks the appendix divider |

## Optional backend: `slidev-theme-scholarly` (not implemented in v1)

Theme-provided layouts (from `shared/layouts.json`): `cover`, `default`,
`intro`, `section`, `center`, `auto-center`, `auto-size`, `toc`, `end`,
`two-cols`, `image-left`, `image-right`, `bullets`, `figure`, `split-image`,
`quote`, `fact`, `statement`, `focus`, `compare`, `methodology`, `results`,
`timeline`, `agenda`, `acknowledgments`, `references`. Components:
`Theorem`, `Block`, `Cite`, `Steps`, `Keywords`, `Columns`, `Highlight`.

| Harness layout   | Slidev layout      |
|------------------|---------------------|
| `cover`          | `cover`             |
| `agenda`         | `agenda`            |
| `section`        | `section`           |
| `claim`          | `statement`         |
| `two-column`     | `two-cols`          |
| `figure`         | `figure`            |
| `figure-side`    | `split-image`       |
| `comparison`     | `compare`           |
| `evidence-table` | `results`           |
| `quote`          | `quote`             |
| `takeaway`       | `focus`             |
| `video`          | `full` (core)       |
| `references`     | `references`        |
| `backup`         | `section` + `default` |

## Local assets: the `public/` requirement

Slidev's own docs are explicit: local images must live in a `public/`
folder and be referenced with a **leading slash**, e.g. `/images/x.png`.
Relative paths like `./assets/images/x.png` are not reliably resolved.

The harness keeps the spec's human-facing `assets/images/`, `assets/videos/`
convention for authoring `asset-guide.md` and `outline.json`. `create-deck.mjs`
creates a `public -> assets` symlink so the same files are servable, and
`scripts/lib/asset-guide.mjs`'s `toSlidevPublicPath()` converts
`assets/images/x.png` → `/images/x.png` for what actually goes in `slides.md`.
`check-assets.mjs` verifies `slides.md` uses the converted path (at a real
path boundary, not just as a substring) rather than the raw `assets/...` path.

## Export filenames

`export-deck.mjs` always passes `slidev export --output <deck-name>.<ext>`
explicitly rather than relying on Slidev's default output naming, so
`organize-output.mjs` knows exactly which file to move.
