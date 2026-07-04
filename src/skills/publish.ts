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
