import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveDeckPaths } from '../scripts/lib/deck-paths.mjs';

test('resolveDeckPaths builds every path relative to the deck root', () => {
  const paths = resolveDeckPaths('presentation/decks/my-talk');
  const root = path.resolve('presentation/decks/my-talk');
  assert.equal(paths.root, root);
  assert.equal(paths.briefPath, path.join(root, 'brief.md'));
  assert.equal(paths.sourcePath, path.join(root, 'source.md'));
  assert.equal(paths.assetGuidePath, path.join(root, 'asset-guide.md'));
  assert.equal(paths.assetsDir, path.join(root, 'assets'));
  assert.equal(paths.assetsImagesDir, path.join(root, 'assets', 'images'));
  assert.equal(paths.assetsVideosDir, path.join(root, 'assets', 'videos'));
  assert.equal(paths.publicDir, path.join(root, 'public'));
  assert.equal(paths.outlinePath, path.join(root, 'outline.json'));
  assert.equal(paths.slidesPath, path.join(root, 'slides.md'));
  assert.equal(paths.packageJsonPath, path.join(root, 'package.json'));
  assert.equal(paths.reportsDir, path.join(root, 'reports'));
  assert.equal(paths.structureReportPath, path.join(root, 'reports', 'structure-report.json'));
  assert.equal(paths.assetReportPath, path.join(root, 'reports', 'asset-report.json'));
  assert.equal(paths.aestheticsReportPath, path.join(root, 'reports', 'aesthetics-report.json'));
  assert.equal(paths.exportReportPath, path.join(root, 'reports', 'export-report.json'));
});

test('resolveDeckPaths derives deckName from the final path segment', () => {
  const paths = resolveDeckPaths('presentation/decks/my-talk');
  assert.equal(paths.deckName, 'my-talk');
});
