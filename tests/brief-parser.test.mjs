import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBrief, getTargetSlideCount } from '../scripts/lib/brief-parser.mjs';

const SAMPLE = `# Brief

- **Title:** Long Context Is Not Long Memory
- **Audience:** ML researchers
- **Goal:** Explain the personalization landscape in 15 minutes
- **Target slide count:** 14
- **Tone:** academic, restrained
- **Style guide:** academic-minimal
- **Outputs:** pdf, pptx
`;

test('parseBrief extracts label/value pairs into kebab-case keys', () => {
  const fields = parseBrief(SAMPLE);
  assert.equal(fields.title, 'Long Context Is Not Long Memory');
  assert.equal(fields.audience, 'ML researchers');
  assert.equal(fields['target-slide-count'], '14');
  assert.equal(fields['style-guide'], 'academic-minimal');
});

test('parseBrief returns an empty object for text with no matching lines', () => {
  assert.deepEqual(parseBrief('# Brief\n\nNothing here.\n'), {});
});

test('getTargetSlideCount extracts the leading integer', () => {
  const fields = parseBrief(SAMPLE);
  assert.equal(getTargetSlideCount(fields), 14);
});

test('getTargetSlideCount returns null when absent', () => {
  assert.equal(getTargetSlideCount({}), null);
});
