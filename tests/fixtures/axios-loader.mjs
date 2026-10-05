import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const fakeAxiosUrl = pathToFileURL(
  path.join(path.dirname(fileURLToPath(import.meta.url)), 'fake-axios.mjs'),
).href;

export async function resolve (specifier, context, nextResolve) {
  if (specifier === 'axios') {
    return { shortCircuit: true, url: fakeAxiosUrl };
  }
  return nextResolve(specifier, context);
}
