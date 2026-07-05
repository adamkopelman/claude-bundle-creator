import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync } from 'fs';
import { join } from 'path';
import { dispatch } from '../../src/cli';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-cli-test-');
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

test('dispatch init scaffolds a bundle', async () => {
  const result = await dispatch(['init', 'my-bundle', 'A test bundle'], tempDir);
  expect(existsSync(join(tempDir, 'my-bundle', 'bundle.json'))).toBe(true);
  expect(result).toContain('Created bundle');
});

test('dispatch validate reports a valid bundle', async () => {
  await dispatch(['init', 'valid-bundle'], tempDir);
  const result = await dispatch(['validate', join(tempDir, 'valid-bundle')], tempDir);
  expect(result).toContain('valid');
});

test('dispatch throws on unknown subcommand', async () => {
  await expect(dispatch(['bogus'], tempDir)).rejects.toThrow();
});

test('dispatch throws on init with no name', async () => {
  await expect(dispatch(['init'], tempDir)).rejects.toThrow();
});
