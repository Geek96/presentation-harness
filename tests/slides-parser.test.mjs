import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  parseSlidesMarkdown,
  extractLayout,
  countBullets,
  countTableRows,
  hasCaptionOrInterpretation,
} from '../scripts/lib/slides-parser.mjs';

const SAMPLE = `---
theme: academic
title: "Talk"
---

# Cover Slide

Presenter

---
layout: table-of-contents
---

# Roadmap

1. One
2. Two

---

# Problem

- point one
- point two
- point three

| A | B |
| --- | --- |
| 1 | 2 |
| 3 | 4 |

This table explains the finding.
`;

test('parseSlidesMarkdown splits headmatter from slides and finds 3 slides', () => {
  const { headmatter, slides } = parseSlidesMarkdown(SAMPLE);
  assert.match(headmatter, /theme: academic/);
  assert.equal(slides.length, 3);
});

test('parseSlidesMarkdown captures per-slide frontmatter only when present', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.equal(slides[0].frontmatter, '');
  assert.match(slides[1].frontmatter, /layout: table-of-contents/);
  assert.equal(slides[2].frontmatter, '');
});

test('parseSlidesMarkdown captures slide body text', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.match(slides[0].body, /# Cover Slide/);
  assert.match(slides[2].body, /# Problem/);
});

test('extractLayout reads layout from frontmatter, defaults to "default"', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.equal(extractLayout(slides[0].frontmatter), 'default');
  assert.equal(extractLayout(slides[1].frontmatter), 'table-of-contents');
});

test('countBullets counts markdown list items in a slide body', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.equal(countBullets(slides[2].body), 3);
});

test('countTableRows counts data rows, excluding header and separator', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.equal(countTableRows(slides[2].body), 2);
});

test('hasCaptionOrInterpretation is true when there is plain prose beyond headings/tables', () => {
  const { slides } = parseSlidesMarkdown(SAMPLE);
  assert.equal(hasCaptionOrInterpretation(slides[2].body), true);
});

test('hasCaptionOrInterpretation is false for a heading-only body', () => {
  assert.equal(hasCaptionOrInterpretation('# Just A Title'), false);
});
