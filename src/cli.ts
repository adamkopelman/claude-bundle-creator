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
