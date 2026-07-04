import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { validateBundle } from '../../src/skills/validate';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-test-');
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

test('validateBundle passes for valid bundle', async () => {
  const bundleDir = join(tempDir, 'valid-bundle');
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(
    join(bundleDir, 'bundle.json'),
    JSON.stringify({
      name: 'valid-bundle',
      description: 'A valid bundle',
    })
  );

  const result = await validateBundle(bundleDir);
  expect(result.valid).toBe(true);
  expect(result.errors).toEqual([]);
});

test('validateBundle fails for invalid bundle.json', async () => {
  const bundleDir = join(tempDir, 'invalid-bundle');
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(
    join(bundleDir, 'bundle.json'),
    JSON.stringify({ name: 'invalid' }) // missing description
  );

  const result = await validateBundle(bundleDir);
  expect(result.valid).toBe(false);
  expect(result.errors.length).toBeGreaterThan(0);
});

test('validateBundle fails if bundle.json missing', async () => {
  const bundleDir = join(tempDir, 'no-manifest');
  mkdirSync(bundleDir, { recursive: true });

  const result = await validateBundle(bundleDir);
  expect(result.valid).toBe(false);
  expect(result.errors).toContain('bundle.json not found');
});
