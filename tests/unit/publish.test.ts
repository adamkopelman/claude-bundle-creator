import { test, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import simpleGit from 'simple-git';
import { publishBundle } from '../../src/skills/publish';

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync('/tmp/bundle-creator-test-');
  // Configure git user for test environment via environment variables
  process.env.GIT_AUTHOR_NAME = 'Test User';
  process.env.GIT_AUTHOR_EMAIL = 'test@example.com';
  process.env.GIT_COMMITTER_NAME = 'Test User';
  process.env.GIT_COMMITTER_EMAIL = 'test@example.com';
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

  // Verify it's a valid git repo by checking for commits
  const git = simpleGit(bundleDir);
  const log = await git.log();
  expect(log.total).toBe(1);
  expect(log.latest?.message).toBe('Initial bundle commit');
});

test('publishBundle adds remote when provided', async () => {
  const bundleDir = join(tempDir, 'my-bundle-remote');
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(join(bundleDir, 'bundle.json'), JSON.stringify({
    name: 'my-bundle-remote',
    description: 'My bundle with remote',
  }));

  const remoteUrl = 'https://github.com/test/repo.git';
  await publishBundle(bundleDir, remoteUrl);

  // Check remote was added
  const git = simpleGit(bundleDir);
  const remotes = await git.getRemotes(true);
  expect(remotes).toHaveLength(1);
  expect(remotes[0].name).toBe('origin');
  expect(remotes[0].refs?.fetch).toBe(remoteUrl);
});
