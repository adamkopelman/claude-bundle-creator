import { z } from 'zod';
import type { BundleManifest } from '../types/index.js';

export const bundleManifestSchema = z.object({
  name: z.string().min(1).regex(/^[a-z0-9-]+$/, 'Name must be lowercase alphanumeric with hyphens'),
  description: z.string().min(1),
  include_plugins: z.array(z.string()).default([]),
  mcp: z.string().optional(),
  memory: z.string().optional(),
  requires_secrets: z.array(z.string()).default([]),
});

export function validateManifest(json: unknown): BundleManifest {
  return bundleManifestSchema.parse(json);
}

export function validateManifestSafe(json: unknown): { valid: boolean; errors: string[] } {
  const result = bundleManifestSchema.safeParse(json);
  if (result.success) {
    return { valid: true, errors: [] };
  }
  return {
    valid: false,
    errors: result.error.errors.map(e => `${e.path.join('.')}: ${e.message}`),
  };
}
