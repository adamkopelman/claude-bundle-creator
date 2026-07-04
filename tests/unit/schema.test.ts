// tests/unit/schema.test.ts
import { test, expect } from 'vitest';
import { bundleManifestSchema, validateManifest } from '../../src/schema/bundle';
import type { BundleManifest } from '../../src/types/index.js';

test('validateManifest accepts valid bundle.json', () => {
  const valid = {
    name: 'test-bundle',
    description: 'A test bundle',
    include_plugins: [],
    requires_secrets: [],
  };
  const result = validateManifest(valid);
  expect(result.name).toBe('test-bundle');
});

test('validateManifest throws on missing required fields', () => {
  expect(() => validateManifest({})).toThrow();
  expect(() => validateManifest({ name: 'test' })).toThrow();
});
