import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  LAYOUT_TYPES,
  CLAIM_EXEMPT_LAYOUTS,
  ENDING_LAYOUTS,
  VIDEO_CAPABLE_LAYOUTS,
  validateOutline,
  buildOutlineSkeleton,
} from '../scripts/lib/outline-schema.mjs';

test('LAYOUT_TYPES has all 14 first-version layouts', () => {
  assert.deepEqual(LAYOUT_TYPES, [
    'cover', 'agenda', 'section', 'claim', 'two-column', 'figure',
    'figure-side', 'comparison', 'evidence-table', 'quote', 'takeaway',
    'video', 'references', 'backup',
  ]);
});

test('validateOutline accepts a well-formed outline', () => {
  const outline = {
    meta: { title: 'Talk', style_guide: 'academic-minimal', theme: 'academic' },
    slides: [
      { slide_id: 's01', layout: 'cover', title: 'Talk', claim: '', evidence: [], asset_refs: [], notes: '' },
      { slide_id: 's02', layout: 'claim', title: 'Point', claim: 'X is true', evidence: ['PaperA'], asset_refs: [], notes: '' },
    ],
  };
  const result = validateOutline(outline);
  assert.deepEqual(result, { valid: true, errors: [] });
});

test('validateOutline rejects missing meta.title', () => {
  const result = validateOutline({ meta: {}, slides: [{ slide_id: 's01', layout: 'cover', title: 'T' }] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('meta.title')));
});

test('validateOutline rejects empty slides array', () => {
  const result = validateOutline({ meta: { title: 'T' }, slides: [] });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('slides')));
});

test('validateOutline rejects an unknown layout', () => {
  const result = validateOutline({
    meta: { title: 'T' },
    slides: [{ slide_id: 's01', layout: 'not-a-layout', title: 'T' }],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('layout')));
});

test('validateOutline rejects duplicate slide_id', () => {
  const result = validateOutline({
    meta: { title: 'T' },
    slides: [
      { slide_id: 's01', layout: 'cover', title: 'A' },
      { slide_id: 's01', layout: 'claim', title: 'B' },
    ],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('duplicate')));
});

test('validateOutline rejects non-array evidence/asset_refs', () => {
  const result = validateOutline({
    meta: { title: 'T' },
    slides: [{ slide_id: 's01', layout: 'claim', title: 'T', evidence: 'oops' }],
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('evidence')));
});

test('CLAIM_EXEMPT_LAYOUTS, ENDING_LAYOUTS, VIDEO_CAPABLE_LAYOUTS are the documented sets', () => {
  assert.deepEqual(CLAIM_EXEMPT_LAYOUTS, ['cover', 'agenda', 'section', 'references', 'backup']);
  assert.deepEqual(ENDING_LAYOUTS, ['takeaway', 'references']);
  assert.deepEqual(VIDEO_CAPABLE_LAYOUTS, ['video']);
});

test('buildOutlineSkeleton produces a cover + agenda starter that validates', () => {
  const outline = buildOutlineSkeleton({ title: 'My Talk' });
  assert.equal(validateOutline(outline).valid, true);
  assert.equal(outline.slides[0].layout, 'cover');
  assert.equal(outline.slides[1].layout, 'agenda');
  assert.equal(outline.meta.style_guide, 'academic-minimal');
});
