import { publishBundle } from '../skills/publish.js';

export async function bundlePublishCommand(args: { path: string; remoteUrl?: string }): Promise<string> {
  await publishBundle(args.path, args.remoteUrl);

  if (args.remoteUrl) {
    return `✅ Bundle published! Remote 'origin' set to ${args.remoteUrl}\n\nNext: git push -u origin main`;
  } else {
    return '✅ Bundle initialized as git repo with initial commit';
  }
}
