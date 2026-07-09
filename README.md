<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.1-7C3AED?style=for-the-badge" alt="Version 1.0.1"/>
  <img src="https://img.shields.io/badge/node-%3E%3D18-3C873A?style=for-the-badge&logo=node.js&logoColor=white" alt="Node >= 18"/>
  <img src="https://img.shields.io/badge/tests-71_passing-10B981?style=for-the-badge" alt="71 tests passing"/>
  <img src="https://img.shields.io/badge/dependencies-zero-6B7280?style=for-the-badge" alt="Zero dependencies"/>
  <img src="https://img.shields.io/badge/license-MIT-6B7280?style=for-the-badge" alt="MIT License"/>
</p>

<h1 align="center">🎞️ presentation-harness</h1>

<p align="center">
  <strong>An asset-aware, design-aware production layer on top of <a href="https://sli.dev">Slidev</a></strong>
  <br/>
  <code>brief + source + assets → structure → slides → aesthetics → pptx/pdf</code>
  <br/><br/>
  Deterministic Node.js scripts do the checking; you (or your AI agent) do the writing.
  No script ever calls an LLM.
</p>

<p align="center">
  <strong>English</strong> | <a href="README.zh-CN.md">简体中文</a>
</p>

---

## ✨ Why this exists

Slidev is a great renderer. It has no opinion about whether your deck is
*structured* well, whether your images are used the way you said they
should be, or whether a slide has quietly turned into a wall of bullets.
`presentation-harness` adds that layer:

- **Stage-gated workflow** — you cannot jump from source material straight
  to slides. Structure is locked first (`outline.json`), then drafted, then
  checked for assets and aesthetics, then exported.
- **Deterministic gates, not vibes** — `check-structure`, `check-assets`,
  and `check-aesthetics` are plain functions with unit tests, not another
  LLM call grading its own homework.
- **Natural-language asset guidance** — describe where an image should (and
  should not) go in plain Markdown; the harness parses it and enforces it.
- **A real layout matrix** — 14 harness-level layout types, mapped to the
  actual layouts shipped by `slidev-theme-academic` and
  `slidev-theme-scholarly`, verified against the published npm packages
  (see [`docs/layout-matrix.md`](docs/layout-matrix.md)).
- **Four style guides as visual contracts** — palette, typography, avoid
  lists, and a title-style rule (`conclusion-style` vs. `neutral`), not just
  a vague "make it look nice" prompt. CJK titles are handled correctly, not
  just whitespace-split.
- **Zero runtime dependencies** — the harness scripts themselves use only
  Node.js built-ins (`fs`, `path`, `child_process`, `node:test`). Slidev and
  its theme live only inside each deck's own `package.json`.

---

## 📦 Quick Start

```bash
git clone https://github.com/Geek96/presentation-harness.git
cd presentation-harness
npm test                                              # 71 tests, zero deps needed
```

```bash
# 1. Scaffold a new deck
node scripts/create-deck.mjs presentation/decks/my-talk

# 2. Fill in brief.md, source.md, asset-guide.md; drop files into assets/

# 3. Scaffold (or validate) outline.json
node scripts/plan-deck.mjs presentation/decks/my-talk

# 4. Fill in the rest of outline.json, then hand-write slides.md from it

# 5–7. Run the deterministic gates
node scripts/check-structure.mjs   presentation/decks/my-talk
node scripts/check-assets.mjs      presentation/decks/my-talk
node scripts/check-aesthetics.mjs  presentation/decks/my-talk

# 8. Install Slidev + theme + Playwright for this deck only
cd presentation/decks/my-talk && npm install && cd -

# 9-10. Export to pptx/pdf and sort the output
node scripts/export-deck.mjs      presentation/decks/my-talk
node scripts/organize-output.mjs  presentation/decks/my-talk
```

Or run steps 5–10 together:

```bash
node scripts/run-harness.mjs presentation/decks/my-talk
```

---

## 🧩 Workflow

```
┌──────────────────────────────────────────────────────────────────┐
│  S1  Brief Intake        brief.md + source.md + asset-guide.md    │
│                                    │                               │
│                                    ▼                               │
│  S2  Structure Planning   outline.json          ── Structure Gate │
│                                    │                               │
│                                    ▼                               │
│  S3  Slide Drafting       slides.md         ── Structure + Asset  │
│                                    │                     Gate      │
│                                    ▼                               │
│  S4  Aesthetic Pass       refined slides.md   ── Aesthetic Gate   │
│                                    │                               │
│                                    ▼                               │
│  S5  Export                pptx / pdf / web  ── Export Gate       │
└──────────────────────────────────────────────────────────────────┘
```

The model (or you) never jumps from source material straight to final
slides — structure is locked before drafting, and drafting is checked
before export.

---

## 🔧 Scripts

| Script | What it does |
|--------|--------------|
| `create-deck.mjs` | Scaffold a new deck from `templates/deck/`, symlink `public -> assets` |
| `plan-deck.mjs` | Scaffold a cover+agenda `outline.json` skeleton, or validate an existing one against the schema |
| `check-structure.mjs` | **Structure Gate** — cover/ending present, every content slide has a claim, slide count vs. brief, title style |
| `check-assets.mjs` | **Asset Gate** — every `asset_ref` exists, respects `asset-guide.md` placement rules, videos on video-capable layouts only, Slidev-compatible paths |
| `check-aesthetics.mjs` | **Aesthetic Gate** — bullet/table density limits, no 3+ consecutive dense slides, style guide avoid-list, figure captions, decorative assets never used as evidence |
| `export-deck.mjs` | Runs `slidev export --format pptx` / `pdf` with an explicit `--output` filename |
| `organize-output.mjs` | Moves exports into `presentation/pptx/` and `presentation/pdf/`, keeps source material in the deck directory |
| `run-harness.mjs` | Runs all of the above in order, stops at the first failing gate |

Every gate writes a machine-readable report to
`presentation/decks/<name>/reports/*.json`.

---

## 🎨 Style Guides

| Style | Best for | Title style |
|-------|----------|-------------|
| [`academic-minimal`](style-guides/academic-minimal.md) | Lab meetings, short research briefings, one claim per slide | conclusion-style |
| [`scholarly-beamer`](style-guides/scholarly-beamer.md) | Conference talks, citations, benchmark tables with a stated eval protocol | neutral |
| [`editorial-research`](style-guides/editorial-research.md) | Public talks, visual narrative, figure-driven storytelling | conclusion-style |
| [`consulting-clean`](style-guides/consulting-clean.md) | Executive summaries, action-sentence titles, recommendation-driven | conclusion-style |

Each style guide defines a palette, typography direction, layout grammar,
image treatment, chart/table rules, an avoid-list, example slide patterns,
and a quality checklist — see [`docs/layout-matrix.md`](docs/layout-matrix.md)
for how the 14 harness layout types map to real Slidev layouts under each
backend.

---

## 👀 Demo

> [`presentation/decks/personalization-landscape/`](presentation/decks/personalization-landscape/)
> is a **real deck**, not a mock-up — built from an actual research
> synthesis (7 method papers, 22 benchmarks) and run through every gate.

- `brief.md` / `source.md` / `outline.json` / `slides.md` — 16 slides, in
  Chinese, condensed from a real LLM-personalization literature synthesis
- All three deterministic gates pass with **0 errors, 0 warnings**:
  `reports/structure-report.json`, `reports/asset-report.json`,
  `reports/aesthetics-report.json`
- Exported end-to-end with real `slidev export`:
  [`presentation/pptx/personalization-landscape.pptx`](presentation/pptx/personalization-landscape.pptx),
  [`presentation/pdf/personalization-landscape.pdf`](presentation/pdf/personalization-landscape.pdf)
  — text-extraction-verified, not just "the export command exited 0"

---

## 📁 Project Structure

```
presentation-harness/
├── scripts/
│   ├── lib/                       # Pure, unit-tested functions
│   │   ├── fs-utils.mjs
│   │   ├── deck-paths.mjs
│   │   ├── outline-schema.mjs
│   │   ├── brief-parser.mjs
│   │   ├── asset-guide.mjs
│   │   ├── slides-parser.mjs
│   │   └── style-guide-loader.mjs
│   ├── create-deck.mjs
│   ├── plan-deck.mjs
│   ├── check-structure.mjs
│   ├── check-assets.mjs
│   ├── check-aesthetics.mjs
│   ├── export-deck.mjs
│   ├── organize-output.mjs
│   └── run-harness.mjs
├── tests/                         # node:test, 71 tests, zero deps
├── templates/deck/                # brief.md / source.md / asset-guide.md / slides.md / package.json
├── style-guides/                  # 4 style guides as visual contracts
├── docs/
│   └── layout-matrix.md           # verified against real npm packages
└── presentation/
    ├── decks/
    │   └── personalization-landscape/   # real example deck (see Demo)
    ├── pptx/                      # exported .pptx output
    ├── pdf/                       # exported .pdf output
    ├── sources/
    └── temp/
```

---

## 🧪 Testing

```bash
npm test
```

71 tests, `node:test` + `node:assert/strict`, zero dependencies. Every
`scripts/lib/*.mjs` module is unit tested; `check-*.mjs` gates are tested
against their pure `run*Checks()` functions.

---

## 🔀 Versioning & Releases

Adapted from [`paper-research-skill`](https://github.com/Geek96/paper-research-skill)'s
convention. `MAJOR.MINOR.PATCH`, stored in `package.json`'s `"version"`
field — the single source of truth.

| Component | Rule |
|-----------|------|
| **PATCH** | +1 on every commit that changes scripts, style guides, docs, or the example deck |
| **MINOR** | Auto-carry when PATCH reaches **10** (PATCH resets to 0) |
| **MAJOR** | Only on an explicit breaking-change decision |

Skip the bump for: `.gitignore`, `LICENSE`, and pure comment/whitespace
changes with no behavior change.

`CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
grouped under `Added` / `Changed` / `Fixed` / `Removed`. A `git tag` +
GitHub Release is cut on every MINOR carry, not on every patch.

---

## 📄 License

MIT © [Geek96](https://github.com/Geek96)
