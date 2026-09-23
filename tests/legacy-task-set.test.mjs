import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const constantsUrl = pathToFileURL(
  path.join(repoRoot, 'dist/cli/constants.js'),
).href;

test('Legacy Task Set: build n\'appartient plus à l\'ensemble des tâches legacy', async () => {
  const { LEGACY_TASKS, LEGACY_TASK_SET } = await import(constantsUrl);

  assert.equal(LEGACY_TASK_SET.has('build'), false);
  assert.equal(LEGACY_TASKS.includes('build'), false);
});
