import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { bundleInitCommand } from '../../src/commands/init';
import { bundleValidateCommand } from '../../src/commands/validate';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-test-');
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

test('bundleInitCommand creates bundle', async () => {
  const result = await bundleInitCommand({
    name: 'test-bundle',
    description: 'Test bundle',
    cwd: tempDir,
  });

  expect(existsSync(join(tempDir, 'test-bundle', 'bundle.json'))).toBe(true);
  expect(result).toContain('Created bundle');
});

test('bundleValidateCommand validates bundle', async () => {
  // First create a bundle
  await bundleInitCommand({
    name: 'valid-bundle',
    cwd: tempDir,
  });

  const result = await bundleValidateCommand({
    path: join(tempDir, 'valid-bundle'),
  });

  expect(result).toContain('valid');
});
