export const LEGACY_TASKS = [
  'addPlugin',
  'addSnippet',
  'dev',
  'init',
  'updatePot',
  'sinceUnreleased',
] as const;

export const LEGACY_TASK_SET = new Set<string>(LEGACY_TASKS);
