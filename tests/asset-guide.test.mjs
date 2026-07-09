import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAssetGuide, toSlidevPublicPath } from '../scripts/lib/asset-guide.mjs';

const SPEC_EXAMPLE = `# Asset Guide

- \`assets/images/method-overview.png\`
  Use in the method section. It explains the fast-slow architecture.
  Do not use it on the cover.

- \`assets/images/benchmark-table.png\`
  Use only as cropped evidence in the benchmark section. Avoid full-slide placement.

- \`assets/videos/demo.mp4\`
  Use near the ending as a demo slide. Keep it visually secondary to the takeaway.
`;

test('parseAssetGuide extracts one entry per asset path with joined guidance text', () => {
  const entries = parseAssetGuide(SPEC_EXAMPLE);
  assert.equal(entries.length, 3);
  assert.equal(entries[0].path, 'assets/images/method-overview.png');
  assert.match(entries[0].guidance, /fast-slow architecture/);
  assert.match(entries[0].guidance, /Do not use it on the cover/);
});

test('parseAssetGuide flags "cover" as avoided only when negated in the same sentence', () => {
  const entries = parseAssetGuide(SPEC_EXAMPLE);
  const methodOverview = entries.find((e) => e.path === 'assets/images/method-overview.png');
  assert.deepEqual(methodOverview.avoidsLayouts, ['cover']);
});

test('parseAssetGuide does not flag "takeaway" when it is descriptive, not a prohibition', () => {
  const entries = parseAssetGuide(SPEC_EXAMPLE);
  const demo = entries.find((e) => e.path === 'assets/videos/demo.mp4');
  assert.deepEqual(demo.avoidsLayouts, []);
});

test('parseAssetGuide finds no layout keyword in "Avoid full-slide placement" (known heuristic limit)', () => {
  const entries = parseAssetGuide(SPEC_EXAMPLE);
  const benchmarkTable = entries.find((e) => e.path === 'assets/images/benchmark-table.png');
  assert.deepEqual(benchmarkTable.avoidsLayouts, []);
});

test('toSlidevPublicPath converts assets/images/x.png to /images/x.png', () => {
  assert.equal(toSlidevPublicPath('assets/images/x.png'), '/images/x.png');
});

test('toSlidevPublicPath converts assets/videos/demo.mp4 to /videos/demo.mp4', () => {
  assert.equal(toSlidevPublicPath('assets/videos/demo.mp4'), '/videos/demo.mp4');
});
