import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';
import type { ScaffoldOptions } from '../types/index.js';

const DEFAULT_BUNDLE_JSON = (name: string, description: string) => ({
  name,
  description,
  include_plugins: [],
  requires_secrets: [],
});

const DEFAULT_README = (name: string, description: string) => `# ${name}

${description}

## Commands

- \`/hello\` - Example command

## Secrets Required

None
`;

const DEFAULT_CLAUDE_MD = (name: string) => `# ${name}

This bundle was created with claude-bundle-creator.
`;

export async function scaffoldBundle(options: ScaffoldOptions): Promise<void> {
  const { name, description, targetDir } = options;

  // Create directories
  mkdirSync(targetDir, { recursive: true });
  mkdirSync(join(targetDir, 'plugin'), { recursive: true });
  mkdirSync(join(targetDir, 'plugin', 'skills'), { recursive: true });
  mkdirSync(join(targetDir, 'plugin', 'commands'), { recursive: true });
  mkdirSync(join(targetDir, 'memory'), { recursive: true });

  // Write bundle.json
  const bundleJson = DEFAULT_BUNDLE_JSON(name, description);
  writeFileSync(
    join(targetDir, 'bundle.json'),
    JSON.stringify(bundleJson, null, 2) + '\n'
  );

  // Write README.md
  writeFileSync(join(targetDir, 'README.md'), DEFAULT_README(name, description));

  // Write memory/CLAUDE.md
  writeFileSync(join(targetDir, 'memory', 'CLAUDE.md'), DEFAULT_CLAUDE_MD(name));

  // Write empty mcp.json
  writeFileSync(
    join(targetDir, 'mcp.json'),
    JSON.stringify({ mcpServers: {} }, null, 2) + '\n'
  );

  // Write placeholder skill
  writeFileSync(
    join(targetDir, 'plugin', 'skills', 'example.ts'),
    `// Example skill for ${name}
export function hello(): string {
  return 'Hello from ${name}!';
}
`
  );

  // Write placeholder command
  writeFileSync(
    join(targetDir, 'plugin', 'commands', 'hello.ts'),
    `// Example command for ${name}
export function execute(): void {
  console.log('Hello from ${name}!');
}
`
  );
}
