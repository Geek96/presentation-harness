import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { loadStyleGuide } from '../scripts/lib/style-guide-loader.mjs';

const SAMPLE = `# academic-minimal

Title Style: conclusion-style

## Best Use Cases

- Modern research briefings

## Avoid List

- Stock photography
- More than one chart per slide
- Unsourced claims

## Quality Checklist

- Every slide has one claim
`;

test('loadStyleGuide reads the Title Style line', () => {
  assert.equal(loadStyleGuide(SAMPLE).titleStyle, 'conclusion-style');
});

test('loadStyleGuide defaults titleStyle to "neutral" when absent', () => {
  assert.equal(loadStyleGuide('# no title style line\n').titleStyle, 'neutral');
});

test('loadStyleGuide extracts the Avoid List section as an array, stopping at the next heading', () => {
  assert.deepEqual(loadStyleGuide(SAMPLE).avoidList, [
    'Stock photography',
    'More than one chart per slide',
    'Unsourced claims',
  ]);
});

test('loadStyleGuide returns an empty avoidList when the section is missing', () => {
  assert.deepEqual(loadStyleGuide('# no avoid list\n').avoidList, []);
});

test('every shipped style guide has a Title Style line and a non-empty Avoid List', () => {
  const dir = path.resolve('style-guides');
  for (const file of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    const { titleStyle, avoidList } = loadStyleGuide(text);
    assert.ok(['neutral', 'conclusion-style'].includes(titleStyle), `${file}: unexpected titleStyle "${titleStyle}"`);
    assert.ok(avoidList.length > 0, `${file}: Avoid List section is empty or missing`);
  }
});
