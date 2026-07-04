import { readFileSync, existsSync } from 'fs';
import { join } from 'path';
import { validateManifestSafe } from '../schema/bundle.js';
import type { ValidationResult } from '../types/index.js';

export async function validateBundle(bundlePath: string): Promise<ValidationResult> {
  const manifestPath = join(bundlePath, 'bundle.json');

  if (!existsSync(manifestPath)) {
    return {
      valid: false,
      errors: ['bundle.json not found'],
    };
  }

  try {
    const content = readFileSync(manifestPath, 'utf-8');
    const json = JSON.parse(content);
    return validateManifestSafe(json);
  } catch (error) {
    return {
      valid: false,
      errors: [`Failed to parse bundle.json: ${error instanceof Error ? error.message : 'unknown error'}`],
    };
  }
}
