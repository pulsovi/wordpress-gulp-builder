#!/usr/bin/env node

/**
 * Wrapper CLI stable :
 * - garde le point d'entree npm dans "bin/"
 * - delegue vers le code compile TypeScript dans "dist/cli/main.js"
 */
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const compiledMain = path.resolve(__dirname, '../dist/cli/main.js');

try {
  await import(pathToFileURL(compiledMain).href);
} catch (error) {
  console.error('[wpbuilder] Impossible de charger le CLI compile :', compiledMain);
  console.error('[wpbuilder] Lancez `yarn build` (ou `npm run build`) puis reessayez.');
  if (error instanceof Error && error.message) {
    console.error('[wpbuilder] Detail:', error.message);
  }
  process.exit(1);
}
