import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  readTextIfExists,
  ensureDir,
  readJsonIfExists,
  writeJson,
  listFilesRecursive,
} from '../scripts/lib/fs-utils.mjs';

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'harness-fs-'));
}

test('readTextIfExists returns null for missing file', () => {
  const dir = tmpDir();
  assert.equal(readTextIfExists(path.join(dir, 'nope.txt')), null);
});

test('readTextIfExists returns contents for existing file', () => {
  const dir = tmpDir();
  fs.writeFileSync(path.join(dir, 'a.txt'), 'hello');
  assert.equal(readTextIfExists(path.join(dir, 'a.txt')), 'hello');
});

test('ensureDir creates nested directories', () => {
  const dir = tmpDir();
  const nested = path.join(dir, 'a', 'b', 'c');
  ensureDir(nested);
  assert.equal(fs.existsSync(nested), true);
});

test('writeJson then readJsonIfExists round-trips', () => {
  const dir = tmpDir();
  const file = path.join(dir, 'out.json');
  writeJson(file, { a: 1, b: [1, 2] });
  assert.deepEqual(readJsonIfExists(file), { a: 1, b: [1, 2] });
  assert.equal(fs.readFileSync(file, 'utf8').endsWith('\n'), true);
});

test('readJsonIfExists returns null for missing file', () => {
  const dir = tmpDir();
  assert.equal(readJsonIfExists(path.join(dir, 'missing.json')), null);
});

test('listFilesRecursive lists nested files as posix relative paths, skipping dotfiles', () => {
  const dir = tmpDir();
  ensureDir(path.join(dir, 'images'));
  fs.writeFileSync(path.join(dir, 'images', 'a.png'), '');
  fs.writeFileSync(path.join(dir, 'images', '.DS_Store'), '');
  ensureDir(path.join(dir, 'videos'));
  fs.writeFileSync(path.join(dir, 'videos', 'demo.mp4'), '');
  const files = listFilesRecursive(dir).sort();
  assert.deepEqual(files, ['images/a.png', 'videos/demo.mp4']);
});
