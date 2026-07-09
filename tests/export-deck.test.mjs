import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildExportPlan } from '../scripts/export-deck.mjs';

test('buildExportPlan requests pptx and pdf with explicit --output filenames', () => {
  const plan = buildExportPlan('my-talk');
  assert.deepEqual(plan, [
    { format: 'pptx', args: ['export', '--format', 'pptx', '--output', 'my-talk.pptx'], outputFile: 'my-talk.pptx' },
    { format: 'pdf', args: ['export', '--format', 'pdf', '--output', 'my-talk.pdf'], outputFile: 'my-talk.pdf' },
  ]);
});
