
import path from 'node:path';
import fg from 'fast-glob';

import {
  SOURCE_FILE_GLOB,
  IGNORED_DIRECTORIES,
} from './scanner.constants';

import type { DiscoveredSourceFile } from './scanner.types';

export async function discoverSourceFiles(
  repositoryPath: string,
): Promise<DiscoveredSourceFile[]> {
  const files = await fg(SOURCE_FILE_GLOB, {
    cwd: repositoryPath,
    ignore: IGNORED_DIRECTORIES,
    onlyFiles: true,
    unique: true,
    dot: false,
    followSymbolicLinks: false,
  });

  return files.map((file) => {
    const extension = path.extname(file).toLowerCase();

    return {
      absolutePath: path.resolve(repositoryPath, file),
      relativePath: file.replace(/\\/g, '/'),
      extension,
    };
  });
}
