import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const fakePromptSyncUrl = pathToFileURL(
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'fake-prompt-sync.mjs'),
).href;

export async function resolve (specifier, context, nextResolve) {
  if (specifier === 'prompt-sync') {
    return { shortCircuit: true, url: fakePromptSyncUrl };
  }
  return nextResolve(specifier, context);
}
