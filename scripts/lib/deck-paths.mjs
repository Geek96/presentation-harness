import path from 'node:path';

export function resolveDeckPaths(deckDir) {
  const root = path.resolve(deckDir);
  const assetsDir = path.join(root, 'assets');
  const reportsDir = path.join(root, 'reports');
  return {
    root,
    deckName: path.basename(root),
    briefPath: path.join(root, 'brief.md'),
    sourcePath: path.join(root, 'source.md'),
    assetGuidePath: path.join(root, 'asset-guide.md'),
    assetsDir,
    assetsImagesDir: path.join(assetsDir, 'images'),
    assetsVideosDir: path.join(assetsDir, 'videos'),
    publicDir: path.join(root, 'public'),
    outlinePath: path.join(root, 'outline.json'),
    slidesPath: path.join(root, 'slides.md'),
    packageJsonPath: path.join(root, 'package.json'),
    reportsDir,
    structureReportPath: path.join(reportsDir, 'structure-report.json'),
    assetReportPath: path.join(reportsDir, 'asset-report.json'),
    aestheticsReportPath: path.join(reportsDir, 'aesthetics-report.json'),
    exportReportPath: path.join(reportsDir, 'export-report.json'),
  };
}
