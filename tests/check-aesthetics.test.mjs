import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAestheticsChecks } from '../scripts/check-aesthetics.mjs';

function slide(layout, body, frontmatter = '') {
  return { frontmatter: frontmatter || `layout: ${layout}`, body };
}

test('passes a clean deck with light bullets and captioned figures', () => {
  const slides = [
    slide('claim', '# Point\n\n- one\n- two\n\nSome interpretation text.'),
    slide('figure', '# Chart\n\n![](/images/a.png)\n\nThis shows the trend.'),
  ];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: [] }, assetGuideEntries: [] });
  assert.deepEqual(result.errors, []);
});

test('errors when a slide has too many bullets', () => {
  const bullets = Array.from({ length: 8 }, (_, i) => `- item ${i}`).join('\n');
  const slides = [slide('claim', `# Many\n\n${bullets}`)];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: [] }, assetGuideEntries: [] });
  assert.ok(result.errors.some((e) => e.includes('bullets')));
});

test('errors when a table exceeds the row density limit', () => {
  const rows = Array.from({ length: 10 }, (_, i) => `| ${i} | ${i} |`).join('\n');
  const body = `# Table\n\n| A | B |\n| --- | --- |\n${rows}`;
  const slides = [slide('evidence-table', body)];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: [] }, assetGuideEntries: [] });
  assert.ok(result.errors.some((e) => e.includes('table')));
});

test('errors when 3+ dense slides run consecutively', () => {
  const denseBody = Array.from({ length: 5 }, (_, i) => `- item ${i}`).join('\n');
  const slides = [slide('claim', denseBody), slide('claim', denseBody), slide('claim', denseBody)];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: [] }, assetGuideEntries: [] });
  assert.ok(result.errors.some((e) => e.includes('consecutive')));
});

test('errors when a slide uses a style guide avoid-list phrase', () => {
  const slides = [slide('claim', '# Point\n\nAs shown by stock photography, this works.')];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: ['stock photography'] }, assetGuideEntries: [] });
  assert.ok(result.errors.some((e) => e.includes('stock photography')));
});

test('errors when a figure slide has no caption or interpretation', () => {
  const slides = [slide('figure', '# Chart\n\n![](/images/a.png)')];
  const result = runAestheticsChecks({ slides, styleGuide: { avoidList: [] }, assetGuideEntries: [] });
  assert.ok(result.errors.some((e) => e.includes('caption')));
});

test('errors when a decorative-labeled asset is used on an evidence-oriented layout', () => {
  const slides = [slide('comparison', '# Compare\n\n![](/images/deco.png)\n\nSome text.')];
  const result = runAestheticsChecks({
    slides,
    styleGuide: { avoidList: [] },
    assetGuideEntries: [{ path: 'assets/images/deco.png', guidance: 'purely decorative background art', avoidsLayouts: [] }],
  });
  assert.ok(result.errors.some((e) => e.includes('decorative')));
});
