# academic-minimal

Title Style: conclusion-style

Modern research briefing. One claim per slide, generous whitespace. Default
style for `presentation-harness` v1, paired with `slidev-theme-academic`.

## Best Use Cases

- Lab meetings and research group talks
- Short (10–20 slide) briefings on a single research question
- Decks where the audience already has domain background

## Palette

- Ink: `#111827`
- Paper: `#FAFAF9`
- Accent: `#2563EB`
- Muted: `#6B7280`
- Evidence highlight: `#059669`

## Typography

- Headings: Inter or system sans, semi-bold, generous line height
- Body: same family as headings, regular weight, 18–22px effective size
- Never mix more than two weights on one slide

## Layout Grammar

- One `claim` slide states one sentence the audience should remember
- `evidence-table` and `comparison` slides carry the numbers; `claim` slides
  never carry raw tables
- Section dividers (`section` layout) appear at most once per 4–5 slides

## Image Treatment

- Figures get a one-line caption underneath, not inside the image
- No drop shadows, no rounded-corner frames, no stock photography
- Screenshots are cropped to the relevant region before use

## Chart and Table Rules

- Tables cap at 8 data rows per slide (see `check-aesthetics.mjs`)
- Highlight the one number that matters, do not bold everything
- Bar/line charts only; avoid 3D or decorative chart styles

## Avoid List

- Stock photography
- More than one chart per slide
- Unsourced claims
- Emoji in slide titles

## Example Slide Patterns

- Cover: title + one-line thesis + presenter/date
- Claim: big sentence, small supporting evidence line beneath
- Comparison: two-column claim-per-side, no more than 3 rows each

## Quality Checklist

- Every content slide has exactly one claim
- Every table fits within the row limit
- Every figure has a caption
- Titles read as conclusions, not topic labels
