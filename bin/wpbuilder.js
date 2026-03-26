/**
 * Point d'entrée hybride : commandes legacy → Gulp, nouvelles commandes → moteur natif (Commander + streams).
 */
import path from 'path';
import { fileURLToPath } from 'url';
import { Command } from 'commander';
import { createConfig } from '../dist/builder/util/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LEGACY_TASKS = new Set([
  'addPlugin',
  'addSnippet',
  'build',
  'dev',
  'init',
  'updatePot',
  'sinceUnreleased',
]);

/** Délègue à Gulp pour une tâche legacy (comportement actuel). */
async function runGulp(taskName, args = process.argv.slice(3)) {
  const cwd = path.resolve(process.cwd());
  const gulpfile = path.resolve(__dirname, '../dist/gulpfile.js');
  process.argv = [
    process.argv[0],
    process.argv[1],
    '--cwd', cwd,
    '-f', gulpfile,
    taskName,
    ...args,
  ];
  const { default: run } = await import('gulp-cli');
  run();
}

/** Point d'entrée : si première position = tâche legacy → Gulp, sinon Commander. */
function main() {
  createConfig();

  const firstArg = process.argv[2];
  const isLegacy = firstArg && LEGACY_TASKS.has(firstArg);

  if (isLegacy) {
    runGulp(firstArg);
    return;
  }

  // Commander pour aide, options globales et futures nouvelles commandes
  const program = new Command();

  program
    .name('wpbuilder')
    .description('Outil de développement et compilation pour projets WordPress')
    .version(process.env.npm_package_version || '1.1.0');

  // Enregistrer les commandes legacy (délégation Gulp) pour --help et cohérence
  for (const task of LEGACY_TASKS) {
    program
      .command(task)
      .description(`(legacy Gulp) Exécute la tâche "${task}"`)
      .allowUnknownOption()
      .action((_opts, cmd) => {
        runGulp(cmd.name(), process.argv.slice(3));
      });
  }

  // Exemple de nouvelle commande (moteur natif, sans Gulp) — à étendre
  program
    .command('info')
    .description('Affiche des infos du projet (nouveau moteur, sans Gulp)')
    .action(async () => {
      const { readFileSync } = await import('fs');
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
        console.log('Projet:', pkg.name || '(sans nom)');
        console.log('CWD:', process.cwd());
      } catch {
        console.log('CWD:', process.cwd());
      }
    });

  program.parse();
}

main();
