# Presentation Harness

An asset-aware, design-aware production layer on top of Slidev. See
`docs/superpowers/specs/2026-07-09-slidev-presentation-harness-design.md`
in the `softwaredevelop` repo for the full design.

## Workflow

1. `node scripts/create-deck.mjs presentation/decks/<name>` — scaffold a new deck.
2. Fill in `brief.md`, `source.md`, `asset-guide.md`, and drop files into `assets/`.
3. `node scripts/plan-deck.mjs presentation/decks/<name>` — scaffold or validate `outline.json`.
4. Fill in the rest of `outline.json`, then hand-write `slides.md` from it.
5. `node scripts/check-structure.mjs presentation/decks/<name>`
6. `node scripts/check-assets.mjs presentation/decks/<name>`
7. `node scripts/check-aesthetics.mjs presentation/decks/<name>`
8. `cd presentation/decks/<name> && npm install` (installs Slidev + theme + Playwright for export)
9. `node scripts/export-deck.mjs presentation/decks/<name>`
10. `node scripts/organize-output.mjs presentation/decks/<name>`

Or run steps 5–10 together with `node scripts/run-harness.mjs presentation/decks/<name>`.

## Layout matrix

See `docs/layout-matrix.md` for how the 14 harness layout types map to
`slidev-theme-academic` (default backend) and `slidev-theme-scholarly` (optional).

## Local assets

Put images in `assets/images/` and videos in `assets/videos/` inside a deck.
`create-deck.mjs` symlinks `public -> assets` so Slidev can serve them.
Reference them in `slides.md` with a leading slash, e.g. `assets/images/foo.png`
becomes `/images/foo.png` — never `./assets/images/foo.png` (Slidev does not
resolve relative asset paths reliably; see `docs/layout-matrix.md`).
