export interface BundleManifest {
  name: string;
  description: string;
  include_plugins?: string[];
  mcp?: string;
  memory?: string;
  requires_secrets?: string[];
}

export interface ScaffoldOptions {
  name: string;
  description: string;
  includePlugins?: string[];
  requiresSecrets?: string[];
  targetDir: string;
}

export interface BundleCreatorState {
  version: string;
  createdBundles: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}
