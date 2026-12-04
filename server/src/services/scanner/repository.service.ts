
import { simpleGit } from 'simple-git';
import path from 'node:path';
import os from 'node:os';
import { mkdir, rm } from 'node:fs/promises';

export interface RepositoryCloneResult {
  repositoryPath: string;
  commitHash: string;
  branch: string;
}

function getRepositoryDirectory(scanId: string): string {
  return path.join(
    os.tmpdir(),
    'driftguard',
    'repositories',
    scanId,
  );
}

function validateGitHubUrl(repositoryUrl: string): void {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(repositoryUrl);
  } catch {
    throw new Error('Invalid GitHub repository URL.');
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.hostname !== 'github.com'
  ) {
    throw new Error(
      'Only public HTTPS GitHub repositories are supported.',
    );
  }
}

export async function cloneRepository(
  repositoryUrl: string,
  scanId: string,
): Promise<RepositoryCloneResult> {
  validateGitHubUrl(repositoryUrl);

  const repositoryPath = getRepositoryDirectory(scanId);

  await mkdir(path.dirname(repositoryPath), {
    recursive: true,
  });

  await rm(repositoryPath, {
    recursive: true,
    force: true,
  });

  const git = simpleGit();

  await git.clone(repositoryUrl, repositoryPath, [
    '--depth',
    '1',
    '--single-branch',
  ]);

  const repositoryGit = simpleGit(repositoryPath);

  const commitHash = (
    await repositoryGit.revparse(['HEAD'])
  ).trim();

  const branchSummary = await repositoryGit.branch();

  return {
    repositoryPath,
    commitHash,
    branch: branchSummary.current || 'HEAD',
  };
}
