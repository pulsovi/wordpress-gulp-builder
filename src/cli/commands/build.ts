import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

import { Command } from 'commander';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runBuildPipeline() {
  const buildModuleUrl = pathToFileURL(
    path.resolve(__dirname, '../../builder/build/index.js'),
  ).href;
  const { build } = await import(buildModuleUrl);

  await new Promise<void>((resolve, reject) => {
    build((error?: Error | null) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

export function registerBuildCommand(program: Command) {
  program
    .command('build')
    .description('Compile les plugins et snippets du projet')
    .allowUnknownOption()
    .action(async () => {
      await runBuildPipeline();
    });
}
