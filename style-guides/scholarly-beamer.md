# scholarly-beamer

Title Style: neutral

Strict academic talk style: citations, theorem/result blocks, restrained
palette. Pairs with the optional `slidev-theme-scholarly` backend (see
`docs/layout-matrix.md`), which ships `Theorem`, `Block`, and `Cite`
components plus `compare`, `results`, `methodology`, and `references`
layouts.

## Best Use Cases

- Conference talks with a formal proof, theorem, or benchmark result
- Talks that must cite prior work inline (not just in a references slide)
- PhD defenses and qualifying exams

## Palette

- Ink: `#1A1A2E`
- Paper: `#FFFFFF`
- Accent: `#16213E`
- Result highlight: `#E94560`

## Typography

- Headings: serif or slab-serif for a formal register
- Body: sans-serif for readability at distance
- Equations rendered via LaTeX math blocks, never as images

## Layout Grammar

- `agenda` slide maps to the theme's `agenda` layout
- `evidence-table` slides use the theme's `results` layout when reporting
  benchmark numbers
- `comparison` slides use the theme's `compare` layout
- `references` slides use the theme's `references` layout, not a generic list

## Image Treatment

- Figures reproduced from cited papers must carry a citation, not just a
  caption
- No illustrative-only images; every image must be either data or a cited
  figure

## Chart and Table Rules

- Report the evaluation protocol (backbone, chunk size, aggregation) next to
  any benchmark table — numbers without protocol context are not allowed
- Tables cap at 8 data rows per slide; split into two slides rather than
  shrinking the font

## Avoid List

- Uncited figures
- Benchmark numbers without a stated evaluation protocol
- Comic Sans or informal script fonts
- Applause slides ("Thank you" as the final content slide — use `takeaway`)

## Example Slide Patterns

- Cover: title, authors, affiliation, venue, date
- Comparison: method vs. method, each side citing its source paper
- Evidence-table: results table + one line naming the eval protocol

## Quality Checklist

- Every empirical claim cites a paper
- Every benchmark table states its evaluation protocol
- The deck ends with `references`, not just `takeaway`
