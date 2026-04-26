import { Command } from 'commander';

import { runLegacyGulpTask } from '../adapters/legacy/gulp.js';
import { createConfig } from '../core/config/createConfig.js';
import { registerNativeCommands } from './commands/index.js';
import { LEGACY_TASK_SET, LEGACY_TASKS } from './constants.js';

function registerLegacyCommands(program: Command) {
  for (const task of LEGACY_TASKS) {
    program
      .command(task)
      .description(`(legacy Gulp) Execute la tache "${task}"`)
      .allowUnknownOption()
      .action((_opts, cmd) => {
        runLegacyGulpTask(cmd.name(), process.argv.slice(3));
      });
  }
}

async function main() {
  await createConfig();

  const firstArg = process.argv[2];
  if (firstArg && LEGACY_TASK_SET.has(firstArg)) {
    runLegacyGulpTask(firstArg);
    return;
  }

  const program = new Command();
  program
    .name('wpbuilder')
    .description('Outil de developpement et compilation pour projets WordPress')
    .version(process.env.npm_package_version || '1.1.0');

  registerLegacyCommands(program);
  registerNativeCommands(program);
  program.parse();
}

void main();
