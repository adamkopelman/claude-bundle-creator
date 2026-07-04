import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync, readFileSync } from 'fs';
import { join } from 'path';
import { scaffoldBundle } from '../../src/skills/scaffold';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-test-');
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

test('scaffoldBundle creates bundle structure', async () => {
  const targetDir = join(tempDir, 'my-bundle');
  await scaffoldBundle({
    name: 'my-bundle',
    description: 'My awesome bundle',
    targetDir,
  });

  expect(existsSync(join(targetDir, 'bundle.json'))).toBe(true);
  expect(existsSync(join(targetDir, 'README.md'))).toBe(true);
  expect(existsSync(join(targetDir, 'plugin'))).toBe(true);
});

test('scaffoldBundle writes valid bundle.json', async () => {
  const targetDir = join(tempDir, 'my-bundle');
  await scaffoldBundle({
    name: 'my-bundle',
    description: 'My awesome bundle',
    targetDir,
  });

  const bundleJson = JSON.parse(readFileSync(join(targetDir, 'bundle.json'), 'utf-8'));
  expect(bundleJson.name).toBe('my-bundle');
  expect(bundleJson.description).toBe('My awesome bundle');
});
