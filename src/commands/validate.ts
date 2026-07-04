import { validateBundle } from '../skills/validate.js';

export async function bundleValidateCommand(args: { path: string }): Promise<string> {
  const result = await validateBundle(args.path);

  if (result.valid) {
    return '✅ Bundle is valid!';
  } else {
    return `❌ Bundle validation failed:\n${result.errors.map(e => `  - ${e}`).join('\n')}`;
  }
}
