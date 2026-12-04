
export const SOURCE_FILE_GLOB = [
  '**/*.js',
  '**/*.jsx',
  '**/*.ts',
  '**/*.tsx',
];

export const IGNORED_DIRECTORIES = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/.git/**',
  '**/coverage/**',
  '**/.next/**',
  '**/out/**',
];

export const HTTP_METHODS = [
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
  'all',
] as const;

export const EXPRESS_RECEIVER_PATTERN = [
  'app',
  'router',
  'server',
] as const;
