import { simpleGit } from 'simple-git';

export async function initRepo(path: string): Promise<void> {
  const git = simpleGit(path);
  await git.init();
  // Configure git user for testing environments
  await git.addConfig('user.email', 'test@example.com');
  await git.addConfig('user.name', 'Test User');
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
