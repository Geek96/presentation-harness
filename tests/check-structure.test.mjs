import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runStructureChecks } from '../scripts/check-structure.mjs';

function slide(overrides) {
  return { slide_id: 's', layout: 'claim', title: 'A Title Here', claim: 'A claim', ...overrides };
}

test('passes for a well-formed deck: cover first, takeaway last, every content slide has a claim', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'claim' }),
      slide({ slide_id: 's03', layout: 'takeaway' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'neutral' });
  assert.deepEqual(result.errors, []);
});

test('fails when the first slide is not a cover', () => {
  const outline = { meta: { title: 'T' }, slides: [slide({ slide_id: 's01', layout: 'claim' }), slide({ slide_id: 's02', layout: 'takeaway' })] };
  const result = runStructureChecks(outline, {}, { titleStyle: 'neutral' });
  assert.ok(result.errors.some((e) => e.includes('cover')));
});

test('fails when the last non-backup slide is not an ending layout', () => {
  const outline = { meta: { title: 'T' }, slides: [slide({ slide_id: 's01', layout: 'cover', claim: '' }), slide({ slide_id: 's02', layout: 'claim' })] };
  const result = runStructureChecks(outline, {}, { titleStyle: 'neutral' });
  assert.ok(result.errors.some((e) => e.includes('must end with')));
});

test('a backup slide after the takeaway does not break the ending check', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'takeaway' }),
      slide({ slide_id: 's03', layout: 'backup', claim: '' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'neutral' });
  assert.deepEqual(result.errors, []);
});

test('fails when a content slide has no claim', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'claim', claim: '' }),
      slide({ slide_id: 's03', layout: 'takeaway' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'neutral' });
  assert.ok(result.errors.some((e) => e.includes('s02') && e.includes('claim')));
});

test('warns (not errors) when slide count is far outside the brief target range', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'takeaway' }),
    ],
  };
  const result = runStructureChecks(outline, { 'target-slide-count': '20' }, { titleStyle: 'neutral' });
  assert.deepEqual(result.errors, []);
  assert.ok(result.warnings.some((w) => w.includes('slide count')));
});

test('warns on a short title when the style guide requires conclusion-style titles', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'claim', title: 'Results' }),
      slide({ slide_id: 's03', layout: 'takeaway' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'conclusion-style' });
  assert.ok(result.warnings.some((w) => w.includes('s02') && w.includes('title')));
});

test('warns on a short CJK topic-label title (word-split heuristic does not apply to Chinese)', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'claim', title: '结果' }),
      slide({ slide_id: 's03', layout: 'takeaway' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'conclusion-style' });
  assert.ok(result.warnings.some((w) => w.includes('s02') && w.includes('title')));
});

test('does not warn on a long CJK conclusion-style title', () => {
  const outline = {
    meta: { title: 'T' },
    slides: [
      slide({ slide_id: 's01', layout: 'cover', claim: '' }),
      slide({ slide_id: 's02', layout: 'claim', title: '噪声也可能让偏好信号更清晰，而不是掩盖它' }),
      slide({ slide_id: 's03', layout: 'takeaway', title: '我们在写作中会做的三件不同的事' }),
    ],
  };
  const result = runStructureChecks(outline, {}, { titleStyle: 'conclusion-style' });
  assert.deepEqual(result.warnings, []);
});
