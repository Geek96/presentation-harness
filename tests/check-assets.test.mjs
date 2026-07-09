import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runAssetChecks } from '../scripts/check-assets.mjs';

function baseOutline(slides) {
  return { meta: { title: 'T' }, slides };
}

test('passes when every asset_ref exists, has guide coverage, and is referenced Slidev-compatibly', () => {
  const outline = baseOutline([
    { slide_id: 's01', layout: 'figure', title: 'T', claim: 'C', asset_refs: ['assets/images/a.png'] },
  ]);
  const result = runAssetChecks({
    outline,
    assetGuideEntries: [{ path: 'assets/images/a.png', guidance: 'use here', avoidsLayouts: [] }],
    assetFiles: ['images/a.png'],
    slidesText: '![](/images/a.png)',
  });
  assert.deepEqual(result.errors, []);
});

test('errors when an asset_ref does not exist on disk', () => {
  const outline = baseOutline([
    { slide_id: 's01', layout: 'figure', title: 'T', claim: 'C', asset_refs: ['assets/images/missing.png'] },
  ]);
  const result = runAssetChecks({ outline, assetGuideEntries: [], assetFiles: [], slidesText: '' });
  assert.ok(result.errors.some((e) => e.includes('missing.png') && e.includes('does not exist')));
});

test('reports unused assets (files with no asset_ref and no guide entry) without erroring', () => {
  const outline = baseOutline([{ slide_id: 's01', layout: 'cover', title: 'T', claim: '' }]);
  const result = runAssetChecks({
    outline,
    assetGuideEntries: [],
    assetFiles: ['images/orphan.png'],
    slidesText: '',
  });
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.unused, ['images/orphan.png']);
});

test('errors when an asset is used on a layout its guide entry explicitly avoids', () => {
  const outline = baseOutline([
    { slide_id: 's01', layout: 'cover', title: 'T', claim: '', asset_refs: ['assets/images/a.png'] },
  ]);
  const result = runAssetChecks({
    outline,
    assetGuideEntries: [{ path: 'assets/images/a.png', guidance: 'Do not use it on the cover.', avoidsLayouts: ['cover'] }],
    assetFiles: ['images/a.png'],
    slidesText: '![](/images/a.png)',
  });
  assert.ok(result.errors.some((e) => e.includes('avoided')));
});

test('errors when a video asset is used on a non-video layout', () => {
  const outline = baseOutline([
    { slide_id: 's01', layout: 'takeaway', title: 'T', claim: 'C', asset_refs: ['assets/videos/demo.mp4'] },
  ]);
  const result = runAssetChecks({ outline, assetGuideEntries: [], assetFiles: ['videos/demo.mp4'], slidesText: '' });
  assert.ok(result.errors.some((e) => e.includes('video') && e.includes('takeaway')));
});

test('errors when slides.md does not reference the asset with a Slidev-compatible path', () => {
  const outline = baseOutline([
    { slide_id: 's01', layout: 'figure', title: 'T', claim: 'C', asset_refs: ['assets/images/a.png'] },
  ]);
  const result = runAssetChecks({
    outline,
    assetGuideEntries: [],
    assetFiles: ['images/a.png'],
    slidesText: '![](./assets/images/a.png)',
  });
  assert.ok(result.errors.some((e) => e.includes('/images/a.png')));
});
