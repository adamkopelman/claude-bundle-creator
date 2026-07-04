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
