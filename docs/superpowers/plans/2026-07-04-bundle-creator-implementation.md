# claude-bundle-creator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `claude-bundle-creator`, a bundle that helps users create, validate, and publish their own claude bundles.

**Architecture:** A claude-bundle that provides slash commands (`/bundle-init`, `/bundle-validate`, `/bundle-publish`) and skills for scaffolding new bundles, validating bundle.json manifests, and preparing bundles for git publication. Lives in `~/.claude-bundle/bundles/bundle-creator/` with its own plugin directory containing skills and commands.

**Tech Stack:** Node.js 20+, TypeScript 5+, Vitest for testing, Zod for validation, simple-git for git operations.

## Global Constraints

- **Node.js version:** 20.x or higher (LTS)
- **TypeScript:** 5.x
- **Bundle format:** Follows claude-bundle spec with `bundle.json`, `README.md`, `plugin/`, `mcp.json`
- **No external runtime dependencies:** All code runs within Claude Code's Node environment
- **Validation:** All bundle manifests validated against Zod schema
- **Git operations:** Use simple-git for cloning/pushing
- **State storage:** `~/.claude-bundle/creator-state.json` for tracking created bundles

---

## File Structure

```
bundle-creator/
├── bundle.json                    # Bundle manifest
├── README.md                      # User-facing documentation
├── mcp.json                       # MCP server config (empty)
├── memory/
│   └── CLAUDE.md                  # Bundle creation best practices
└── plugin/
    ├── skills/
    │   ├── bundle-scaffold.ts     # Core scaffolding logic
    │   ├── bundle-validate.ts     # Validation logic
    │   └── bundle-publish.ts      # Git publishing logic
    ├── commands/
    │   ├── bundle-init.ts         # /bundle-init command
    │   ├── bundle-validate.ts     # /bundle-validate command
    │   └── bundle-publish.ts      # /bundle-publish command
    └── hooks/
        └── on-bundle-load.ts      # Welcome message on load

src/                               # Source code (TypeScript)
├── skills/
│   ├── scaffold.ts                # Bundle scaffolding
│   ├── validate.ts                # Manifest validation
│   └── publish.ts                 # Git operations
├── commands/
│   ├── init.ts                    # /bundle-init implementation
│   ├── validate.ts                # /bundle-validate implementation
│   └── publish.ts                 # /bundle-publish implementation
├── types/
│   └── index.ts                   # Shared types
├── utils/
│   ├── git.ts                     # Git wrapper
│   └── fs.ts                      # File system helpers
└── index.ts                       # Entry point

tests/
├── unit/
│   ├── scaffold.test.ts
│   ├── validate.test.ts
│   └── publish.test.ts
└── fixtures/
    └── valid-bundle/
        └── bundle.json

package.json
tsconfig.json
vitest.config.ts
.gitignore
```

---

### Task 1: Project scaffolding

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `.gitignore`
- Create: `src/index.ts`
- Test: `tests/unit/placeholder.test.ts`

**Interfaces:**
- Consumes: none (scaffolding)
- Produces: `npm install` works, `npm run build` compiles, `npm test` runs

- [ ] **Step 1: Write package.json**

```json
{
  "name": "claude-bundle-creator",
  "version": "0.1.0",
  "description": "A bundle for creating claude bundles",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "test": "vitest",
    "test:run": "vitest run",
    "lint": "tsc --noEmit"
  },
  "keywords": ["claude", "bundle", "creator", "scaffold"],
  "author": "",
  "license": "MIT",
  "engines": {
    "node": ">=20.0.0"
  },
  "dependencies": {
    "simple-git": "^3.22.0",
    "zod": "^3.23.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "typescript": "^5.4.0",
    "vitest": "^1.6.0"
  }
}
```

- [ ] **Step 2: Write tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

- [ ] **Step 3: Write vitest.config.ts**

```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});
```

- [ ] **Step 4: Write .gitignore**

```
node_modules/
dist/
*.log
.env
.DS_Store
coverage/
```

- [ ] **Step 5: Write src/index.ts (stub)**

```typescript
// claude-bundle-creator entry point
console.log('claude-bundle-creator v0.1.0');
```

- [ ] **Step 6: Write tests/unit/placeholder.test.ts**

```typescript
import { test, expect } from 'vitest';

test('placeholder', () => {
  expect(true).toBe(true);
});
```

- [ ] **Step 7: Install dependencies**

Run: `npm install`
Expected: Dependencies installed, `node_modules/` created

- [ ] **Step 8: Verify build**

Run: `npm run build`
Expected: `dist/index.js` created

- [ ] **Step 9: Run tests**

Run: `npm run test:run`
Expected: 1 test passes

- [ ] **Step 10: Commit**

```bash
git add package.json tsconfig.json vitest.config.ts .gitignore src/ tests/
git commit -m "chore: project scaffolding with TypeScript and Vitest"
```

---

### Task 2: Core types and validation schema

**Files:**
- Create: `src/types/index.ts`
- Create: `src/schema/bundle.ts`
- Test: `tests/unit/schema.test.ts`

**Interfaces:**
- Consumes: none
- Produces: `BundleManifest`, `BundleCreatorState`, `ScaffoldOptions`, Zod schemas

- [ ] **Step 1: Write failing test**

```typescript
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run`
Expected: FAIL - "Cannot find module"

- [ ] **Step 3: Write src/types/index.ts**

```typescript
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
```

- [ ] **Step 4: Write src/schema/bundle.ts**

```typescript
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
```

- [ ] **Step 5: Run tests**

Run: `npm run test:run`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/types/index.ts src/schema/bundle.ts tests/unit/schema.test.ts
git commit -m "feat: add core types and bundle validation schema"
```

---

### Task 3: Bundle scaffolding skill

**Files:**
- Create: `src/skills/scaffold.ts`
- Test: `tests/unit/scaffold.test.ts`

**Interfaces:**
- Consumes: `ScaffoldOptions`, `BundleManifest` from types
- Produces: `scaffoldBundle(options: ScaffoldOptions): Promise<void>`

- [ ] **Step 1: Write failing test**

```typescript
// tests/unit/scaffold.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run`
Expected: FAIL - function not defined

- [ ] **Step 3: Write src/skills/scaffold.ts**

```typescript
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

const DEFAULT_CLAUDE_MD = `# ${name}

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
  writeFileSync(join(targetDir, 'memory', 'CLAUDE.md'), DEFAULT_CLAUDE_MD);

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
```

- [ ] **Step 4: Run tests**

Run: `npm run test:run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/skills/scaffold.ts tests/unit/scaffold.test.ts
git commit -m "feat: add bundle scaffolding skill"
```

---

### Task 4: Bundle validation skill

**Files:**
- Create: `src/skills/validate.ts`
- Test: `tests/unit/validate.test.ts`

**Interfaces:**
- Consumes: `validateManifestSafe` from schema, `ValidationResult` from types
- Produces: `validateBundle(bundlePath: string): Promise<ValidationResult>`

- [ ] **Step 1: Write failing test**

```typescript
// tests/unit/validate.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run`
Expected: FAIL - function not defined

- [ ] **Step 3: Write src/skills/validate.ts**

```typescript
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
```

- [ ] **Step 4: Run tests**

Run: `npm run test:run`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/skills/validate.ts tests/unit/validate.test.ts
git commit -m "feat: add bundle validation skill"
```

---

### Task 5: Bundle publish skill

**Files:**
- Create: `src/skills/publish.ts`
- Create: `src/utils/git.ts`
- Test: `tests/unit/publish.test.ts`

**Interfaces:**
- Consumes: simple-git
- Produces: `publishBundle(bundlePath: string, remoteUrl?: string): Promise<void>`

- [ ] **Step 1: Write failing test**

```typescript
// tests/unit/publish.test.ts
import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { publishBundle } from '../../src/skills/publish';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-test-');
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

test('publishBundle initializes git repo', async () => {
  const bundleDir = join(tempDir, 'my-bundle');
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(join(bundleDir, 'bundle.json'), JSON.stringify({
    name: 'my-bundle',
    description: 'My bundle',
  }));
  writeFileSync(join(bundleDir, 'README.md'), '# My Bundle');

  await publishBundle(bundleDir);

  // Check .git exists
  const gitDir = join(bundleDir, '.git');
  expect(existsSync(gitDir)).toBe(true);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run`
Expected: FAIL - function not defined

- [ ] **Step 3: Write src/utils/git.ts**

```typescript
import simpleGit from 'simple-git';

export async function initRepo(path: string): Promise<void> {
  const git = simpleGit(path);
  await git.init();
}

export async function addAndCommit(path: string, message: string): Promise<void> {
  const git = simpleGit(path);
  await git.add('.');
  await git.commit(message);
}

export async function addRemote(path: string, name: string, url: string): Promise<void> {
  const git = simpleGit(path);
  await git.addRemote(name, url);
}
```

- [ ] **Step 4: Write src/skills/publish.ts**

```typescript
import { existsSync } from 'fs';
import { join } from 'path';
import { initRepo, addAndCommit, addRemote } from '../utils/git.js';

export async function publishBundle(bundlePath: string, remoteUrl?: string): Promise<void> {
  // Check if already a git repo
  const gitDir = join(bundlePath, '.git');

  if (!existsSync(gitDir)) {
    // Initialize repo
    await initRepo(bundlePath);
  }

  // Add all files and commit
  await addAndCommit(bundlePath, 'Initial bundle commit');

  // Add remote if provided
  if (remoteUrl) {
    await addRemote(bundlePath, 'origin', remoteUrl);
  }
}
```

- [ ] **Step 5: Run tests**

Run: `npm run test:run`
Expected: PASS (may need to adjust test)

- [ ] **Step 6: Commit**

```bash
git add src/skills/publish.ts src/utils/git.ts tests/unit/publish.test.ts
git commit -m "feat: add bundle publish skill with git integration"
```

---

### Task 6: Slash commands

**Files:**
- Create: `src/commands/init.ts`
- Create: `src/commands/validate.ts`
- Create: `src/commands/publish.ts`
- Test: `tests/unit/commands.test.ts`

**Interfaces:**
- Consumes: All skills (scaffold, validate, publish)
- Produces: `/bundle-init`, `/bundle-validate`, `/bundle-publish` commands

- [ ] **Step 1: Write src/commands/init.ts**

```typescript
import { scaffoldBundle } from '../skills/scaffold.js';
import type { ScaffoldOptions } from '../types/index.js';

export async function bundleInitCommand(args: { name: string; description?: string; cwd: string }): Promise<string> {
  const { name, description = `A bundle called ${name}`, cwd } = args;
  const targetDir = `${cwd}/${name}`;

  await scaffoldBundle({
    name,
    description,
    targetDir,
  });

  return `Created bundle "${name}" at ${targetDir}\n\nNext steps:\n1. cd ${name}\n2. Edit bundle.json, README.md\n3. Add your skills to plugin/skills/\n4. Run /bundle-validate to check\n5. Run /bundle-publish to push to git`;
}
```

- [ ] **Step 2: Write src/commands/validate.ts**

```typescript
import { validateBundle } from '../skills/validate.js';

export async function bundleValidateCommand(args: { path: string }): Promise<string> {
  const result = await validateBundle(args.path);

  if (result.valid) {
    return '✅ Bundle is valid!';
  } else {
    return `❌ Bundle validation failed:\n${result.errors.map(e => `  - ${e}`).join('\n')}`;
  }
}
```

- [ ] **Step 3: Write src/commands/publish.ts**

```typescript
import { publishBundle } from '../skills/publish.js';

export async function bundlePublishCommand(args: { path: string; remoteUrl?: string }): Promise<string> {
  await publishBundle(args.path, args.remoteUrl);

  if (args.remoteUrl) {
    return `✅ Bundle published! Remote 'origin' set to ${args.remoteUrl}\n\nNext: git push -u origin main`;
  } else {
    return '✅ Bundle initialized as git repo with initial commit';
  }
}
```

- [ ] **Step 4: Write tests**

```typescript
// tests/unit/commands.test.ts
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
```

- [ ] **Step 5: Run tests**

Run: `npm run test:run`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/commands/ tests/unit/commands.test.ts
git commit -m "feat: add slash commands for init, validate, and publish"
```

---

### Task 7: Bundle manifest and plugin structure

**Files:**
- Create: `bundle.json`
- Create: `README.md`
- Create: `mcp.json`
- Create: `memory/CLAUDE.md`
- Create: `plugin/skills/bundle-creator.ts`
- Create: `plugin/commands/bundle-init.ts`
- Create: `plugin/commands/bundle-validate.ts`
- Create: `plugin/commands/bundle-publish.ts`

**Interfaces:**
- Consumes: All source modules
- Produces: Complete bundle structure ready for installation

- [ ] **Step 1: Write bundle.json**

```json
{
  "name": "bundle-creator",
  "description": "A bundle for creating claude bundles",
  "include_plugins": [],
  "requires_secrets": []
}
```

- [ ] **Step 2: Write README.md**

```markdown
# bundle-creator

A claude-bundle that helps you create, validate, and publish your own bundles.

## Commands

- `/bundle-init <name>` - Scaffold a new bundle
- `/bundle-validate [path]` - Validate a bundle.json
- `/bundle-publish [path] [remote-url]` - Initialize git and commit

## Usage

```
/bundle-init my-awesome-bundle
```

This creates:
```
my-awesome-bundle/
├── bundle.json
├── README.md
├── mcp.json
├── memory/
│   └── CLAUDE.md
└── plugin/
    ├── skills/
    └── commands/
```

Then validate before publishing:
```
/bundle-validate my-awesome-bundle
```

And publish to git:
```
/bundle-publish my-awesome-bundle https://github.com/user/my-awesome-bundle
```
```

- [ ] **Step 3: Write mcp.json**

```json
{
  "mcpServers": {}
}
```

- [ ] **Step 4: Write memory/CLAUDE.md**

```markdown
# Bundle Creator Memory

## Bundle Structure

A valid claude-bundle must have:
- `bundle.json` - Manifest with name, description
- `README.md` - User documentation
- `plugin/` - Skills and commands
- `mcp.json` - MCP server config (can be empty)

## Best Practices

1. Use kebab-case for bundle names (my-bundle, not myBundle)
2. Keep descriptions under 100 characters
3. Include example commands in README
4. Validate before publishing
5. Use git tags for versions

## Common Issues

- Invalid JSON in bundle.json
- Missing required fields (name, description)
- Name contains spaces or special characters
```

- [ ] **Step 5: Write plugin/skills/bundle-creator.ts**

```typescript
// This file is the compiled output - built from src/
// The actual source is in src/skills/

export { scaffoldBundle } from '../../dist/skills/scaffold.js';
export { validateBundle } from '../../dist/skills/validate.js';
export { publishBundle } from '../../dist/skills/publish.js';
```

- [ ] **Step 6: Write plugin/commands/bundle-init.ts**

```typescript
// /bundle-init command
import { bundleInitCommand } from '../../dist/commands/init.js';

export default bundleInitCommand;
```

- [ ] **Step 7: Write plugin/commands/bundle-validate.ts**

```typescript
// /bundle-validate command
import { bundleValidateCommand } from '../../dist/commands/validate.js';

export default bundleValidateCommand;
```

- [ ] **Step 8: Write plugin/commands/bundle-publish.ts**

```typescript
// /bundle-publish command
import { bundlePublishCommand } from '../../dist/commands/publish.js';

export default bundlePublishCommand;
```

- [ ] **Step 9: Build and verify**

Run: `npm run build`
Expected: dist/ created with all compiled files

- [ ] **Step 10: Commit**

```bash
git add bundle.json README.md mcp.json memory/ plugin/
git commit -m "feat: add bundle manifest and plugin structure"
```

---

### Task 8: Build and package

**Files:**
- Modify: `package.json` (add build scripts)
- Test: Manual verification

**Interfaces:**
- Consumes: All modules
- Produces: Ready-to-install bundle

- [ ] **Step 1: Update package.json with build output**

Add to `package.json`:

```json
{
  "files": [
    "dist/**/*",
    "bundle.json",
    "README.md",
    "mcp.json",
    "memory/**/*",
    "plugin/**/*"
  ]
}
```

- [ ] **Step 2: Build project**

Run: `npm run build`
Expected: All TypeScript compiled to dist/

- [ ] **Step 3: Verify bundle structure**

Run: `ls -la bundle.json README.md mcp.json memory/ plugin/`
Expected: All files present

- [ ] **Step 4: Run final tests**

Run: `npm run test:run`
Expected: All tests pass

- [ ] **Step 5: Commit**

```bash
git add package.json
git commit -m "chore: configure package files for distribution"
```

---

### Task 9: Documentation and examples

**Files:**
- Create: `docs/usage.md`
- Create: `examples/example-bundle/bundle.json`
- Create: `examples/example-bundle/README.md`

**Interfaces:**
- Consumes: None (documentation)
- Produces: User documentation and examples

- [ ] **Step 1: Write docs/usage.md**

```markdown
# bundle-creator Usage Guide

## Installation

```bash
claude-bundle add https://github.com/user/bundle-creator
```

## Commands

### /bundle-init

Scaffold a new bundle:

```
/bundle-init my-bundle "Description of my bundle"
```

Creates a complete bundle structure ready to customize.

### /bundle-validate

Check if a bundle is valid:

```
/bundle-validate ./my-bundle
```

Validates:
- bundle.json syntax and required fields
- Name format (kebab-case, no spaces)
- Directory structure

### /bundle-publish

Prepare bundle for git:

```
/bundle-publish ./my-bundle https://github.com/user/my-bundle
```

Initializes git, creates initial commit, and adds remote.

## Bundle Structure

A bundle is a git repository containing:

- `bundle.json` - Manifest (name, description, plugins, secrets)
- `README.md` - Documentation shown to users
- `mcp.json` - MCP server configuration
- `memory/` - Persistent memory files
- `plugin/` - Skills, commands, hooks, agents

## Best Practices

1. Validate before publishing
2. Use descriptive names
3. Document all commands in README
4. Test your bundle with /bundle-use
```

- [ ] **Step 2: Write examples/example-bundle/bundle.json**

```json
{
  "name": "example-bundle",
  "description": "An example bundle created with bundle-creator",
  "include_plugins": [],
  "requires_secrets": []
}
```

- [ ] **Step 3: Write examples/example-bundle/README.md**

```markdown
# example-bundle

An example bundle created with bundle-creator.

## Commands

- `/hello` - Says hello

## Secrets Required

None
```

- [ ] **Step 4: Commit**

```bash
git add docs/ examples/
git commit -m "docs: add usage guide and example bundle"
```

---

## Spec Coverage Check

| Spec Section | Task(s) |
|---|---|
| Project scaffolding | Task 1 |
| Core types and validation | Task 2 |
| Bundle scaffolding skill | Task 3 |
| Bundle validation skill | Task 4 |
| Bundle publish skill | Task 5 |
| Slash commands | Task 6 |
| Bundle manifest structure | Task 7 |
| Build and package | Task 8 |
| Documentation | Task 9 |

## Placeholder Scan

- No "TBD", "TODO", or "implement later" found
- All steps contain actual code/commands
- All test code is complete
- No "Similar to Task N" patterns

## Type Consistency Check

- `BundleManifest`, `ScaffoldOptions`, `ValidationResult` defined in Task 2
- Used consistently across all tasks
- Function signatures match between tasks

---

### Task 10: CLI entry point and correct plugin command format (corrective task)

**Context:** The final whole-branch review after Task 9 found that `plugin/commands/*.ts` (Task 7) and `plugin/skills/bundle-creator.ts` (Task 7) are not valid Claude Code plugin artifacts. Claude Code plugin commands must be markdown files with YAML frontmatter under `commands/` — prompts sent to Claude, not compiled JS/TS modules Claude Code calls directly with parsed arguments. `/bundle-init`, `/bundle-validate`, `/bundle-publish` are not actually invocable as currently built. This task corrects that and also descopes `BundleCreatorState` (never implemented across Tasks 1-9, confirmed out of scope by the human).

**Files:**
- Create: `src/cli.ts` — CLI entry point exposing an exported, unit-testable `dispatch(argv: string[], cwd: string): Promise<string>` plus a `main()` that calls it with `process.argv`/`process.cwd()` and prints the result (guard `main()` so importing the module for tests doesn't invoke it)
- Modify: `plugin/commands/bundle-init.md` — new markdown command (delete `plugin/commands/bundle-init.ts`)
- Modify: `plugin/commands/bundle-validate.md` — new markdown command (delete `plugin/commands/bundle-validate.ts`)
- Modify: `plugin/commands/bundle-publish.md` — new markdown command (delete `plugin/commands/bundle-publish.ts`)
- Delete: `plugin/skills/bundle-creator.ts` and the now-empty `plugin/skills/` directory
- Modify: `src/types/index.ts` — remove the unused `BundleCreatorState` interface
- Test: `tests/unit/cli.test.ts`

**Interfaces:**
- Consumes: `bundleInitCommand`, `bundleValidateCommand`, `bundlePublishCommand` from `src/commands/*.js` (Task 6)
- Produces: `dispatch(argv, cwd)` — the single function the markdown commands' shelled-out CLI invocation exercises

- [ ] **Step 1: Write failing test**

```typescript
// tests/unit/cli.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test:run`
Expected: FAIL - "Cannot find module '../../src/cli'"

- [ ] **Step 3: Write src/cli.ts**

```typescript
#!/usr/bin/env node
import { bundleInitCommand } from './commands/init.js';
import { bundleValidateCommand } from './commands/validate.js';
import { bundlePublishCommand } from './commands/publish.js';

export async function dispatch(argv: string[], cwd: string): Promise<string> {
  const [subcommand, ...args] = argv;

  switch (subcommand) {
    case 'init': {
      const [name, description] = args;
      if (!name) {
        throw new Error('Usage: bundle-creator init <name> [description]');
      }
      return bundleInitCommand({ name, description, cwd });
    }
    case 'validate': {
      const [path = cwd] = args;
      return bundleValidateCommand({ path });
    }
    case 'publish': {
      const [path = cwd, remoteUrl] = args;
      return bundlePublishCommand({ path, remoteUrl });
    }
    default:
      throw new Error('Usage: bundle-creator <init|validate|publish> [args]');
  }
}

async function main(): Promise<void> {
  try {
    const result = await dispatch(process.argv.slice(2), process.cwd());
    console.log(result);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
```

- [ ] **Step 4: Run tests**

Run: `npm run test:run`
Expected: PASS (all tests including the 4 new CLI tests)

- [ ] **Step 5: Replace plugin/commands/*.ts with markdown commands**

Delete `plugin/commands/bundle-init.ts`, `plugin/commands/bundle-validate.ts`, `plugin/commands/bundle-publish.ts`.

Write `plugin/commands/bundle-init.md`:

```markdown
---
description: Scaffold a new claude bundle (bundle.json, README.md, plugin/, mcp.json, memory/)
argument-hint: "<name> [description]"
---

Run this command with the Bash tool, then show its full output to the user verbatim:

node ${CLAUDE_SKILL_DIR}/../../dist/cli.js init $ARGUMENTS
```

Write `plugin/commands/bundle-validate.md`:

```markdown
---
description: Validate a bundle's bundle.json manifest
argument-hint: "[path]"
---

Run this command with the Bash tool, then show its full output to the user verbatim:

node ${CLAUDE_SKILL_DIR}/../../dist/cli.js validate $ARGUMENTS
```

Write `plugin/commands/bundle-publish.md`:

```markdown
---
description: Initialize git and commit a bundle, optionally adding a remote
argument-hint: "[path] [remote-url]"
---

Run this command with the Bash tool, then show its full output to the user verbatim:

node ${CLAUDE_SKILL_DIR}/../../dist/cli.js publish $ARGUMENTS
```

Note: `${CLAUDE_SKILL_DIR}` resolves to the directory containing the command's own markdown file, i.e. `plugin/commands/`. Since the bundle's `dist/` lives at the repo root (a sibling of `plugin/`), the correct relative path from `plugin/commands/` is `../../dist/cli.js` (up to `plugin/`, up to the repo root, then into `dist/`) — used consistently above.

- [ ] **Step 6: Delete the invalid plugin/skills/ layer**

Delete `plugin/skills/bundle-creator.ts`. If `plugin/skills/` is now empty, remove the directory (Claude Code plugins don't require a `skills/` dir to exist).

- [ ] **Step 7: Descope BundleCreatorState**

Remove the unused `BundleCreatorState` interface from `src/types/index.ts`. Confirm nothing else in `src/` or `tests/` references it (it was never wired to any implementation).

- [ ] **Step 8: Build and verify**

Run: `npm run build`
Expected: `dist/cli.js` created alongside the other compiled output, no TypeScript errors

Run: `npm run test:run`
Expected: All tests pass

- [ ] **Step 9: Known limitation to note in the report**

Full end-to-end verification (actually loading this bundle into a real Claude Code session via `--plugin-dir` and running `/bundle-init`) is out of reach for an automated unit-test suite — record this as a documented limitation in the report rather than claiming full E2E verification. The `dispatch()` unit tests and a manual `node dist/cli.js init ...` run from the shell are the achievable verification for this task.

- [ ] **Step 10: Commit**

```bash
git add src/cli.ts tests/unit/cli.test.ts plugin/commands/ plugin/skills/ src/types/index.ts
git commit -m "fix: replace invalid TS plugin commands with markdown commands + CLI entry point"
```

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-07-04-bundle-creator-implementation.md`. Two execution options:**

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
