# Changelog

All notable user-facing changes to **presentation-harness** are documented here.

Format: [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
Version scheme: `MAJOR.MINOR.PATCH`, stored in `package.json` — see the
[Versioning & Releases](README.md#-versioning--releases) section of the
README for the rules.

---

## [1.0.1] — 2026-07-09

### Added
- `README.zh-CN.md` — Chinese README with language switcher
- `CHANGELOG.md` — this file
- Versioning & Releases section in `README.md` (adapted from
  `paper-research-skill`'s convention)

---

## [1.0.0] — 2026-07-09

### Added
- Initial harness implementation: 8 unit-tested `scripts/lib/*.mjs` modules
  (outline schema, brief/asset-guide/slides parsers, style-guide loader)
- 7 gate/CLI scripts: `create-deck`, `plan-deck`, `check-structure`,
  `check-assets`, `check-aesthetics`, `export-deck`, `organize-output`,
  plus `run-harness` to chain them
- 4 style guides as visual contracts: `academic-minimal`,
  `scholarly-beamer`, `editorial-research`, `consulting-clean`
- `docs/layout-matrix.md` — 14 harness layout types mapped to
  `slidev-theme-academic` and `slidev-theme-scholarly`, verified against
  the real npm packages rather than assumed from memory
- CJK-aware `conclusion-style` title-length heuristic (counts CJK
  characters directly instead of whitespace-splitting, which always
  returns 1 "word" for Chinese titles)
- Real example deck `presentation/decks/personalization-landscape/`
  (Chinese, 16 slides) built from an actual LLM-personalization research
  synthesis, passing all three gates and exported end-to-end to a
  text-extraction-verified `.pptx` / `.pdf`
- `README.md`, `LICENSE` (MIT)
- 71 passing tests (`node:test`, zero runtime dependencies)
